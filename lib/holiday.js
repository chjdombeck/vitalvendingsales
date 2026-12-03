'use client';

import { useEffect, useState } from 'react';

// Holiday decorations window (Eastern time).
// Starts Dec 1, 2026 12:00 AM ET. Ends Jan 1, 2027 11:59 PM ET (Jan 2, 04:59 UTC).
export const HOLIDAY_START = Date.UTC(2026, 11, 1, 5, 0, 0);
export const HOLIDAY_END = Date.UTC(2027, 0, 2, 4, 59, 59);

export const isHolidaySeason = () => {
  const now = Date.now();
  return now >= HOLIDAY_START && now <= HOLIDAY_END;
};

// Checked in the browser after mount (pages are prebuilt as static HTML),
// so decorations turn on and off by date without a redeploy.
export function useHolidaySeason() {
  const [active, setActive] = useState(false);
  useEffect(() => { setActive(isHolidaySeason()); }, []);
  return active;
}
