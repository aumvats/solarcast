import type {
  BatteryConfig,
  TOUConfig,
  DayForecast,
  ActionItem,
  OptimizationResult,
} from "@/types";
import { formatHour, formatCurrency } from "./utils";

interface OptimizationInput {
  days: DayForecast[];
  battery: BatteryConfig;
  tou: TOUConfig;
  dailyUsageEstimate: number;
}

function getRate(hour: number, tou: TOUConfig): number {
  if (!tou.enabled) return tou.flat_rate;
  for (const window of tou.schedule) {
    if (window.hours.includes(hour)) return window.rate;
  }
  return tou.flat_rate;
}

function getRateLabel(hour: number, tou: TOUConfig): string {
  if (!tou.enabled) return "flat";
  for (const window of tou.schedule) {
    if (window.hours.includes(hour)) return window.label.toLowerCase();
  }
  return "standard";
}

function findBestConsecutiveWindow(
  surplusHours: { hour: number; surplus: number }[],
  count: number
): { start: number; end: number } | null {
  if (surplusHours.length < count) return null;
  let bestSum = -Infinity;
  let bestStart = 0;
  for (let i = 0; i <= surplusHours.length - count; i++) {
    let sum = 0;
    for (let j = 0; j < count; j++) {
      sum += surplusHours[i + j].surplus;
    }
    if (sum > bestSum) {
      bestSum = sum;
      bestStart = i;
    }
  }
  if (bestSum <= 0) return null;
  return {
    start: surplusHours[bestStart].hour,
    end: surplusHours[bestStart + count - 1].hour + 1,
  };
}

export function runOptimization(input: OptimizationInput): OptimizationResult {
  const { days, battery, tou, dailyUsageEstimate } = input;
  const actions: ActionItem[] = [];
  let weeklyTotalSavings = 0;

  const weekAvgKwh =
    days.reduce((s, d) => s + d.kwh, 0) / Math.max(days.length, 1);

  for (let d = 0; d < days.length; d++) {
    const day = days[d];
    const hourlyUsage = dailyUsageEstimate / 24;

    // Calculate surplus per hour
    const surplusHours = day.hourlyKwh.map((kwh, h) => ({
      hour: h,
      surplus: kwh - hourlyUsage,
    }));

    // Best appliance window (top 3 consecutive surplus hours)
    const bestWindow = findBestConsecutiveWindow(
      surplusHours.filter((h) => h.surplus > 0),
      3
    );
    if (bestWindow && d < 2) {
      actions.push({
        time_window: `${formatHour(bestWindow.start)}–${formatHour(bestWindow.end)}`,
        action: `Run heavy appliances ${day.dayName} ${formatHour(bestWindow.start)}–${formatHour(bestWindow.end)}`,
        reason: "Peak solar production window — maximize solar self-consumption",
        type: "solar",
      });
    }

    // Battery optimization
    if (battery.enabled && battery.capacity_kwh > 0) {
      const usableCapacity =
        battery.capacity_kwh * (1 - battery.reserve_pct / 100);

      // Compute deficit hours with their rate (once), then derive cheap/expensive sorts
      const deficitHoursWithRate = surplusHours
        .filter((h) => h.surplus < 0)
        .map((h) => ({ ...h, rate: getRate(h.hour, tou) }));

      const deficitHours = [...deficitHoursWithRate].sort((a, b) => a.rate - b.rate);
      const peakDeficitHours = [...deficitHoursWithRate].sort((a, b) => b.rate - a.rate);

      if (tou.enabled && deficitHours.length > 0 && peakDeficitHours.length > 0) {
        const cheapRate = deficitHours[0].rate;
        const expensiveRate = peakDeficitHours[0].rate;

        if (expensiveRate > cheapRate && d < 2) {
          const savings = usableCapacity * (expensiveRate - cheapRate);
          weeklyTotalSavings += savings;

          // Find discharge window
          const peakHours = peakDeficitHours.slice(0, 5).map((h) => h.hour).sort((a, b) => a - b);
          if (peakHours.length > 0) {
            const peakLabel = getRateLabel(peakHours[0], tou);
            actions.push({
              time_window: `${formatHour(peakHours[0])}–${formatHour(peakHours[peakHours.length - 1] + 1)}`,
              action: `Discharge battery ${formatHour(peakHours[0])}–${formatHour(peakHours[peakHours.length - 1] + 1)}`,
              reason: `Avoid ${peakLabel} rates (${formatCurrency(expensiveRate)}/kWh)`,
              estimated_savings: savings,
              type: "savings",
            });
          }

          // Find cheapest charge window
          const cheapHours = deficitHours.slice(0, 5).map((h) => h.hour).sort((a, b) => a - b);
          if (cheapHours.length > 0) {
            const cheapLabel = getRateLabel(cheapHours[0], tou);
            actions.push({
              time_window: `${formatHour(cheapHours[0])}–${formatHour(cheapHours[cheapHours.length - 1] + 1)}`,
              action: `Charge battery from grid (${cheapLabel}, ${formatCurrency(cheapRate)}/kWh)`,
              reason: `Cheapest rate window for pre-charging`,
              type: "solar",
            });
          }
        }
      }

      // Low production day warning
      if (day.kwh < weekAvgKwh * 0.5 && d > 0) {
        const prevDay = days[d - 1];
        actions.push({
          time_window: `${prevDay.dayName} evening`,
          action: `Pre-charge battery — ${day.dayName} production drops ${Math.round((1 - day.kwh / weekAvgKwh) * 100)}%`,
          reason: `${day.dayName} forecast is ${day.kwh.toFixed(1)} kWh (below average). Pre-charge to cover peak hours.`,
          type: "warning",
        });
      }
    }

    // Best day callout
    if (d === days.reduce((best, curr, i) => (curr.kwh > days[best].kwh ? i : best), 0)) {
      if (day.kwh > weekAvgKwh * 1.1) {
        actions.push({
          time_window: day.dayName,
          action: `Best day this week: ${day.dayName} (${day.kwh.toFixed(1)} kWh)`,
          reason: "Schedule heavy energy usage for maximum solar offset",
          type: "solar",
        });
      }
    }
  }

  // Savings estimate from flat rate even without TOU
  if (!tou.enabled && days.length > 0) {
    weeklyTotalSavings =
      days.reduce((s, d) => s + d.kwh, 0) * tou.flat_rate;
  } else if (!battery.enabled && tou.enabled) {
    // Calculate savings from shifting usage to solar hours
    weeklyTotalSavings = days.reduce((s, d) => s + d.kwh, 0) * tou.flat_rate;
  }

  return {
    action_plan: actions,
    weekly_savings_estimate: weeklyTotalSavings,
  };
}
