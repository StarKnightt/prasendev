let pending: Promise<number> | null = null;

/**
 * Counts this visit and returns the total. The layout and the homepage footer
 * share one request per page load. The server decides who is a new visitor.
 */
export function getVisitorCount(): Promise<number> {
  pending ??= fetchCount().catch((error) => {
    pending = null; // let the next caller try again
    throw error;
  });
  return pending;
}

async function fetchCount(): Promise<number> {
  const response = await fetch('/api/visitor-count', { credentials: 'include' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const count = (await response.json())?.count;
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 1) {
    throw new Error('Invalid visitor count');
  }
  return count;
}
