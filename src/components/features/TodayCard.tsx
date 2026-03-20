"use client";

import type { DayForecast } from "@/types";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import WeatherIcon from "./WeatherIcon";

interface TodayCardProps {
  day: DayForecast;
}

export default function TodayCard({ day }: TodayCardProps) {
  const descriptions: Record<string, string> = {
    Great: "Great day for heavy usage",
    Good: "Average production day",
    Low: "Low production — conserve energy",
  };

  return (
    <Card className="p-6 border-t-2 border-t-primary">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-secondary font-medium uppercase tracking-wide">
            Today&rsquo;s Forecast
          </p>
          <p className="text-4xl font-heading font-bold text-text-primary mt-1">
            {day.kwh.toFixed(1)} kWh
          </p>
          <p className="text-sm text-text-secondary mt-1">
            {descriptions[day.qualityBadge]}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Badge variant={day.qualityBadge}>{day.qualityBadge}</Badge>
          <div className="flex items-center gap-1.5">
            <WeatherIcon cloudCover={day.cloudCover} size={24} />
            <span className="text-lg text-text-primary font-medium">
              {Math.round(day.temp)}°C
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-6 mt-4 pt-4 border-t border-border">
        <div>
          <p className="text-xs text-text-secondary">Peak Output</p>
          <p className="text-sm font-semibold text-text-primary">
            {day.peakKw.toFixed(1)} kW
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Cloud Cover</p>
          <p className="text-sm font-semibold text-text-primary">
            {Math.round(day.cloudCover)}%
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Temperature</p>
          <p className="text-sm font-semibold text-text-primary">
            {Math.round(day.temp)}°C
          </p>
        </div>
      </div>
    </Card>
  );
}
