"use client";

import { useEffect, useState } from "react";

function calc(expiry: string) {
  const diff = new Date(expiry).getTime() - Date.now();
  if (diff <= 0) return { expired: true, days: 0, hours: 0, percent: 100 };
  const days = Math.floor(diff / (24 * 60 * 60 * 1000));
  const hours = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  return { expired: false, days, hours, percent: 0 };
}

export function ExpiryCountdown({
  expiryDate,
  durationDays,
  joinDate,
}: {
  expiryDate: string;
  durationDays: number;
  joinDate: string;
}) {
  const [now, setNow] = useState(() => calc(expiryDate));

  useEffect(() => {
    const t = setInterval(() => setNow(calc(expiryDate)), 60 * 1000);
    return () => clearInterval(t);
  }, [expiryDate]);

  const total = durationDays * 24 * 60 * 60 * 1000;
  const remaining = new Date(expiryDate).getTime() - Date.now();
  const elapsed = new Date(joinDate).getTime() > 0 ? total - remaining : 0;
  const usedPercent = Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/45">Time remaining</p>
          {now.expired ? (
            <p className="mt-1 font-display text-3xl font-bold text-red-400">Expired</p>
          ) : (
            <p className="mt-1 font-display text-3xl font-bold">
              {now.days}
              <span className="ml-1 text-base font-medium text-white/55">days</span>
              <span className="ml-2 text-base font-medium text-white/55">{now.hours} hrs</span>
            </p>
          )}
        </div>
        <p className="text-xs text-white/45">{usedPercent}% of plan used</p>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className={`h-full rounded-full transition-all ${
            now.expired ? "bg-red-400" : usedPercent > 80 ? "bg-amber-400" : "bg-accent"
          }`}
          style={{ width: `${Math.max(4, usedPercent)}%` }}
        />
      </div>
    </div>
  );
}
