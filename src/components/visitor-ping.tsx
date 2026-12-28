'use client';
import { useEffect } from 'react';
import { getVisitorCount } from '@/lib/visitor-count';

/** Counts the visit on every page. The number itself shows only in the homepage footer. */
export function VisitorPing() {
  useEffect(() => {
    getVisitorCount().catch(() => {});
  }, []);
  return null;
}
