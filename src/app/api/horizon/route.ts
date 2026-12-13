import { NextRequest } from 'next/server';
import { horizonSvg, istNow } from '@/lib/horizon';

// Drawn per request so the sky always matches the time in India.
export const dynamic = 'force-dynamic';

// ?t=HH:MM and ?date=YYYY-MM-DD preview another moment; anything else is ignored.
export function GET(request: NextRequest) {
  const now = istNow();
  const q = request.nextUrl.searchParams;
  const t = q.get('t')?.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  const d = q.get('date')?.match(/^\d{4}-\d{2}-\d{2}$/);

  const svg = horizonSvg(d ? d[0] : now.date, t ? Number(t[1]) : now.hh, t ? Number(t[2]) : now.mm);

  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      // GitHub's image proxy (camo) honours this and refetches on every view.
      'Cache-Control': 'no-cache, no-store, max-age=0, must-revalidate',
    },
  });
}
