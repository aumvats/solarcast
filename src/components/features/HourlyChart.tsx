"use client";

import dynamic from "next/dynamic";
import type { DayForecast } from "@/types";
import { formatHour } from "@/lib/utils";

const LineChart = dynamic(
  () => import("recharts").then((mod) => mod.LineChart),
  { ssr: false }
);
const Line = dynamic(() => import("recharts").then((mod) => mod.Line), {
  ssr: false,
});
const XAxis = dynamic(() => import("recharts").then((mod) => mod.XAxis), {
  ssr: false,
});
const YAxis = dynamic(() => import("recharts").then((mod) => mod.YAxis), {
  ssr: false,
});
const Tooltip = dynamic(
  () => import("recharts").then((mod) => mod.Tooltip),
  { ssr: false }
);
const ResponsiveContainer = dynamic(
  () => import("recharts").then((mod) => mod.ResponsiveContainer),
  { ssr: false }
);
const ReferenceArea = dynamic(
  () => import("recharts").then((mod) => mod.ReferenceArea),
  { ssr: false }
);

interface HourlyChartProps {
  day: DayForecast;
}

export default function HourlyChart({ day }: HourlyChartProps) {
  const data = day.hourlyKwh.map((kwh, h) => ({
    hour: h,
    hourLabel: formatHour(h),
    kw: Math.round(kwh * 100) / 100,
  }));

  // Find peak hours (hours with production > 50% of peak)
  const peakKw = Math.max(...day.hourlyKwh);
  const threshold = peakKw * 0.5;
  let peakStart = data.findIndex((d) => d.kw >= threshold);
  let peakEnd = data.length - 1 - [...data].reverse().findIndex((d) => d.kw >= threshold);
  if (peakStart < 0) peakStart = 10;
  if (peakEnd < 0) peakEnd = 14;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-heading font-semibold text-lg text-text-primary">
          {day.dayName} — Hourly Breakdown
        </h3>
        <span className="text-sm text-text-secondary">
          Peak: {formatHour(day.hourlyKwh.indexOf(peakKw))} ({peakKw.toFixed(2)} kW)
        </span>
      </div>
      <div className="w-full h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <ReferenceArea
              x1={peakStart}
              x2={peakEnd}
              fill="#FFFBEB"
              fillOpacity={1}
            />
            <XAxis
              dataKey="hour"
              tick={{ fontSize: 11, fill: "#78716C" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(h: number) => (h % 3 === 0 ? formatHour(h) : "")}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#78716C" }}
              axisLine={false}
              tickLine={false}
              unit=" kW"
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as { hourLabel: string; kw: number };
                return (
                  <div className="bg-surface border border-border rounded-sm p-2 shadow-lg text-sm">
                    <span className="font-semibold text-text-primary">
                      {d.hourLabel}
                    </span>
                    <span className="text-text-secondary ml-2">{d.kw} kW</span>
                  </div>
                );
              }}
            />
            <Line
              type="monotone"
              dataKey="kw"
              stroke="#059669"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: "#059669" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
