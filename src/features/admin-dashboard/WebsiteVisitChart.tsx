"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/src/lib/api/client";
import { useAuthStore } from "@/src/features/auth/store/authStore";
type Analytics = {
  timezone: string;
  total: number;
  periodTotal: number;
  days: { date: string; visits: number; cumulative: number }[];
};
export function WebsiteVisitChart() {
  const admin = useAuthStore((s) => s.user?.id);
  const [days, setDays] = useState(30);
  const [cumulative, setCumulative] = useState(false);
  const q = useQuery({
    queryKey: ["website-visits", admin, days],
    queryFn: async ({ signal }) => {
      const r = await apiFetch(`/api/v1/admin/website-visits?days=${days}`, {
        signal,
      });
      if (!r.ok) throw new Error("Unable to load website visit statistics");
      return r.json() as Promise<Analytics>;
    },
    enabled: !!admin,
    refetchInterval: 60000,
  });
  const points = q.data?.days ?? [];
  const values = points.map((p) => (cumulative ? p.cumulative : p.visits));
  const max = Math.max(1, ...values);
  const coords = values
    .map(
      (v, i) =>
        `${50 + (i * 880) / Math.max(1, values.length - 1)},${225 - (v / max) * 190}`,
    )
    .join(" ");
  return (
    <section className="space-y-4 rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl">Website visits</h2>
          <p className="text-sm text-muted">
            bhutanesemarketplace.au · daily browser visits
          </p>
        </div>
        <div className="flex gap-2">
          <select
            aria-label="Visit period"
            className="rounded border border-line p-2 text-sm"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            {[7, 30, 90].map((n) => (
              <option key={n} value={n}>
                {n} days
              </option>
            ))}
          </select>
          <select
            aria-label="Chart measure"
            className="rounded border border-line p-2 text-sm"
            value={cumulative ? "total" : "daily"}
            onChange={(e) => setCumulative(e.target.value === "total")}
          >
            <option value="daily">Daily visits</option>
            <option value="total">Cumulative visits</option>
          </select>
        </div>
      </div>
      {q.isPending && <p>Loading visit graph…</p>}
      {q.isError && (
        <p role="alert">
          {q.error.message}{" "}
          <button className="underline" onClick={() => void q.refetch()}>
            Retry
          </button>
        </p>
      )}
      {q.data && (
        <>
          <div className="flex gap-8">
            <p>
              <strong className="text-2xl">
                {q.data.periodTotal.toLocaleString()}
              </strong>{" "}
              <span className="text-sm text-muted">in this period</span>
            </p>
            <p>
              <strong className="text-2xl">
                {q.data.total.toLocaleString()}
              </strong>{" "}
              <span className="text-sm text-muted">since tracking began</span>
            </p>
          </div>
          <svg
            viewBox="0 0 960 270"
            role="img"
            aria-label={`${cumulative ? "Cumulative" : "Daily"} visits over ${days} days`}
            className="w-full"
          >
            <title>Website visit trend</title>
            {[0, 0.5, 1].map((t) => (
              <g key={t}>
                <line
                  x1="50"
                  x2="930"
                  y1={225 - t * 190}
                  y2={225 - t * 190}
                  stroke="currentColor"
                  className="text-line"
                />
                <text
                  x="40"
                  y={230 - t * 190}
                  textAnchor="end"
                  fontSize="11"
                  fill="currentColor"
                >
                  {Math.round(t * max)}
                </text>
              </g>
            ))}
            <polyline
              points={coords}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-brand"
            />
            {points.map((p, i) => (
              <circle
                key={p.date}
                cx={50 + (i * 880) / Math.max(1, values.length - 1)}
                cy={225 - (values[i] / max) * 190}
                r="4"
                fill="currentColor"
                className="text-brand"
              >
                <title>
                  {p.date}: {values[i]} {cumulative ? "cumulative" : "daily"}{" "}
                  visits
                </title>
              </circle>
            ))}
            <text x="50" y="255" fontSize="11" fill="currentColor">
              {points[0]?.date}
            </text>
            <text
              x="930"
              y="255"
              textAnchor="end"
              fontSize="11"
              fill="currentColor"
            >
              {points.at(-1)?.date}
            </text>
          </svg>
          <details className="text-sm">
            <summary className="cursor-pointer text-muted">
              View daily figures
            </summary>
            <div className="mt-2 max-h-64 overflow-auto">
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th>Date (UTC)</th>
                    <th>Daily visits</th>
                    <th>Cumulative</th>
                  </tr>
                </thead>
                <tbody>
                  {points.map((p) => (
                    <tr key={p.date}>
                      <td>{p.date}</td>
                      <td>{p.visits}</td>
                      <td>{p.cumulative}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
          <p className="text-xs text-muted">
            One visit per browser per UTC day. Repeat requests are deduplicated.
            This is an approximate audience trend, not a count of individual
            people. Historical visits before tracking was installed are
            unavailable.
          </p>
        </>
      )}
    </section>
  );
}
