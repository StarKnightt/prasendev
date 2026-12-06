import { NextRequest, NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';

// Force dynamic rendering since we use cookies
export const dynamic = 'force-dynamic';

const VISITOR_KEY = 'portfolio_visitors';
const SEEN_PREFIX = 'portfolio_visitor_seen:';
const COOKIE_NAME = 'visitor_counted';
// One visitor is counted once per 30 days, by cookie and by a server-side
// fingerprint, so clearing cookies or opening a private window does not count again.
const WINDOW_SECONDS = 60 * 60 * 24 * 30;

// Crawlers, link previews, monitors and scripts are not visitors.
const BOT_UA =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|curl|wget|python|httpx|axios|node-fetch|go-http|java\/|okhttp|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|monitor|vercel|cloudflare/i;

// Initialize Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

/** No count to report: a 503 the client hides, instead of a fake count of 0. */
function unavailable(error: string) {
  return NextResponse.json(
    { error },
    { status: 503, headers: { 'Cache-Control': 'no-store' } }
  );
}

function clientIp(request: NextRequest): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    ''
  );
}

async function fingerprint(ip: string, ua: string): Promise<string> {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${ip}|${ua}`)
  );
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Only a real page view counts: the site's own fetch from a browser
 * (browsers send Sec-Fetch-Site on every fetch), not a bot or a direct hit.
 */
function isCountable(request: NextRequest, ua: string): boolean {
  if (!ua || BOT_UA.test(ua)) return false;
  return request.headers.get('sec-fetch-site') === 'same-origin';
}

function countOnly(count: number) {
  return NextResponse.json(
    { count, incremented: false },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function GET(request: NextRequest) {
  try {
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
      console.warn('Upstash Redis not configured');
      return unavailable('Redis not configured');
    }

    const ua = request.headers.get('user-agent') ?? '';
    const alreadyCounted = request.cookies.get(COOKIE_NAME)?.value === 'true';

    if (alreadyCounted || !isCountable(request, ua)) {
      return countOnly((await redis.get<number>(VISITOR_KEY)) || 0);
    }

    // Count once per person per window, even without the cookie.
    const seenKey = SEEN_PREFIX + (await fingerprint(clientIp(request), ua));
    const firstSeen = await redis.set(seenKey, 1, { nx: true, ex: WINDOW_SECONDS });
    const count = firstSeen
      ? await redis.incr(VISITOR_KEY)
      : (await redis.get<number>(VISITOR_KEY)) || 0;

    const response = NextResponse.json(
      { count, incremented: Boolean(firstSeen) },
      { headers: { 'Cache-Control': 'no-store' } }
    );
    response.cookies.set(COOKIE_NAME, 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: WINDOW_SECONDS,
      path: '/',
    });
    return response;
  } catch (error) {
    console.error('Visitor count error:', error);
    return unavailable('Failed to fetch count');
  }
}
