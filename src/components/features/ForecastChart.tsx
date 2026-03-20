"use client";

import dynamic from "next/dynamic";
import type { DayForecast } from "@/types";
import Badge from "@/components/ui/Badge";
import WeatherIcon from "./WeatherIcon";

const BarChart = dynamic(
  () => import("recharts").then((mod) => mod.BarChart),
  { ssr: false }
);
const Bar = dynamic(() => import("recharts").then((mod) => mod.Bar), {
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
const Cell = dynamic(() => import("recharts").then((mod) => mod.Cell), {
  ssr: false,
});

interface ForecastChartProps {
  days: DayForecast[];
  bestDayIndex: number;
  onSelectDay: (index: number) => void;
  selectedDay: number;
}

function getBarColor(kwh: number, avgKwh: number): string {
  if (kwh > avgKwh * 0.75) return "#D97706";
  if (kwh > avgKwh * 0.4) return "#FBBF24";
  return "#D6D3D1";
}

export default function ForecastChart({
  days,
  bestDayIndex,
  onSelectDay,
  selectedDay,
}: ForecastChartProps) {
  if (days.length === 0) return null;

  const avgKwh = days.reduce((s, d) => s + d.kwh, 0) / days.length;
  const chartData = days.map((d, i) => ({
    ...d,
    index: i,
    kwhRounded: Math.round(d.kwh * 10) / 10,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-heading font-semibold text-lg text-text-primary">
          7-Day Forecast
        </h3>
        {days[bestDayIndex] && (
          <Badge variant="Great">
            Best: {days[bestDayIndex].dayName} ({days[bestDayIndex].kwh.toFixed(1)} kWh)
          </Badge>
        )}
      </div>

      <div className="w-full h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            onClick={(data) => {
              if (data && data.activeTooltipIndex != null && typeof data.activeTooltipIndex === "number") {
                onSelectDay(data.activeTooltipIndex);
              }
            }}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <XAxis
              dataKey="dayName"
              tick={{ fontSize: 13, fill: "#78716C" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#78716C" }}
              axisLine={false}
              tickLine={false}
              unit=" kWh"
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as DayForecast & { index: number };
                return (
                  <div className="bg-surface border border-border rounded-md p-3 shadow-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <WeatherIcon cloudCover={d.cloudCover} size={16} />
                      <span className="font-semibold text-text-primary">
                        {d.dayName}
                      </span>
                      <Badge variant={d.qualityBadge}>{d.qualityBadge}</Badge>
                    </div>
                    <p className="text-sm text-text-primary">
                      {d.kwh.toFixed(1)} kWh • Peak {d.peakKw.toFixed(1)} kW
                    </p>
                    <p className="text-xs text-text-secondary">
                      {Math.round(d.temp)}°C • {Math.round(d.cloudCover)}% cloud
                    </p>
                  </div>
                );
              }}
            />
            <Bar dataKey="kwhRounded" radius={[4, 4, 0, 0]} cursor="pointer">
              {chartData.map((d, i) => (
                <Cell
                  key={i}
                  fill={getBarColor(d.kwh, avgKwh)}
                  stroke={i === selectedDay ? "#1C1917" : "transparent"}
                  strokeWidth={i === selectedDay ? 2 : 0}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Day labels with weather icons below chart */}
      <div className="grid grid-cols-7 gap-1 mt-1">
        {days.map((d, i) => (
          <button
            key={i}
            onClick={() => onSelectDay(i)}
            className={`flex flex-col items-center py-1.5 rounded-sm transition-all duration-fast ${
              i === selectedDay ? "bg-primary/5 scale-105" : "hover:bg-bg hover:scale-105"
            }`}
          >
            <WeatherIcon cloudCover={d.cloudCover} size={16} />
            <span className="text-xs text-text-secondary mt-0.5">
              {Math.round(d.temp)}°
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
