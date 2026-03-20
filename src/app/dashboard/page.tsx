"use client";

import { useState, useEffect, useCallback } from "react";
import type {
  UserConfig,
  ForecastResult,
  OptimizationResult,
} from "@/types";
import { DEFAULT_USER_CONFIG } from "@/types";
import { fetchForecast } from "@/lib/api/openmeteo";
import { buildForecastResult } from "@/lib/pv-model";
import { runOptimization } from "@/lib/optimization-engine";
import { getCache } from "@/lib/storage";
import TodayCard from "@/components/features/TodayCard";
import ForecastChart from "@/components/features/ForecastChart";
import HourlyChart from "@/components/features/HourlyChart";
import ActionPlanPanel from "@/components/features/ActionPlanPanel";
import SavingsCalculator from "@/components/features/SavingsCalculator";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Loader2, Sun, Settings } from "lucide-react";
import Link from "next/link";

type DashState = "loading" | "ready" | "empty" | "error";

export default function DashboardPage() {
  const [state, setState] = useState<DashState>("loading");
  const [config, setConfig] = useState<UserConfig>(DEFAULT_USER_CONFIG);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [optimization, setOptimization] = useState<OptimizationResult | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [stale, setStale] = useState(false);

  const loadData = useCallback(async () => {
    // Try loading config from localStorage (works for anonymous users)
    const savedConfig = getCache<UserConfig>("sc_config");
    const cfg = savedConfig || DEFAULT_USER_CONFIG;
    setConfig(cfg);

    if (!cfg.location) {
      setState("empty");
      return;
    }

    // QA: fixed missing try/catch — unhandled throws from buildForecastResult/runOptimization
    // left dashboard permanently stuck in "loading" state with no recovery path
    try {
      const { data, stale: isStale } = await fetchForecast(
        cfg.location.lat,
        cfg.location.lng,
        cfg.plan === "pro"
      );

      if (!data) {
        setState("error");
        return;
      }

      setStale(isStale);
      const result = buildForecastResult(data, cfg.panel, cfg.location.lat);
      setForecast(result);

      const opt = runOptimization({
        days: result.days,
        battery: cfg.battery,
        tou: cfg.tou,
        dailyUsageEstimate: 30,
      });
      setOptimization(opt);
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="min-h-screen bg-bg">
      <nav className="sticky top-0 z-30 bg-surface/80 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <Sun size={24} className="text-primary transition-transform duration-normal group-hover:rotate-45" />
            <span className="font-heading font-bold text-lg text-text-primary">
              SolarCast
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/settings">
              <Button variant="ghost" className="text-sm">
                <Settings size={16} className="mr-1.5" />
                Settings
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Loading */}
        {state === "loading" && (
          <div className="flex flex-col items-center py-20">
            <Loader2 size={40} className="animate-spin text-primary" />
            <p className="text-text-secondary mt-4">Loading your dashboard...</p>
          </div>
        )}

        {/* Empty — no config */}
        {state === "empty" && (
          <Card className="p-10 text-center animate-fade-up">
            <Sun size={48} className="text-primary mx-auto mb-4" />
            <h2 className="font-heading text-xl font-semibold text-text-primary">
              Welcome to SolarCast
            </h2>
            <p className="text-text-secondary mt-2 max-w-md mx-auto">
              Set up your location and panel configuration to see your personalized
              solar forecast and action plan.
            </p>
            <div className="flex items-center justify-center gap-3 mt-6">
              <Link href="/settings">
                <Button>Configure My System</Button>
              </Link>
              <Link href="/">
                <Button variant="secondary">Try Forecast First</Button>
              </Link>
            </div>
          </Card>
        )}

        {/* Error */}
        {state === "error" && (
          <Card className="p-8 text-center animate-fade-up">
            <Sun size={40} className="text-text-secondary mx-auto mb-3" />
            <p className="text-text-primary font-medium">
              Unable to load forecast data.
            </p>
            <p className="text-sm text-text-secondary mt-1">
              Weather data is temporarily unavailable. Please try again shortly.
            </p>
            <Button onClick={loadData} className="mt-4">
              Retry
            </Button>
          </Card>
        )}

        {/* Dashboard content */}
        {state === "ready" && forecast && optimization && (
          <div className="space-y-6 stagger-children">
            {stale && (
              <div className="bg-warning/10 border border-warning/30 text-warning rounded-md px-4 py-2 text-sm">
                Showing cached forecast. Live data temporarily unavailable.
              </div>
            )}

            {/* Today card */}
            {forecast.days[0] && <TodayCard day={forecast.days[0]} />}

            {/* Action plan */}
            <Card className="p-6">
              <ActionPlanPanel
                actions={optimization.action_plan}
                isPro={config.plan === "pro"}
              />
              {optimization.action_plan.length === 0 && (
                <p className="text-sm text-text-secondary text-center py-4">
                  No specific actions needed today. Enjoy the sunshine!
                </p>
              )}
            </Card>

            {/* Forecast chart */}
            <Card className="p-6">
              <ForecastChart
                days={forecast.days}
                bestDayIndex={forecast.bestDayIndex}
                onSelectDay={setSelectedDay}
                selectedDay={selectedDay}
              />
            </Card>

            {/* Hourly chart */}
            {forecast.days[selectedDay] && (
              <Card className="p-6">
                <HourlyChart day={forecast.days[selectedDay]} />
              </Card>
            )}

            {/* Savings */}
            <SavingsCalculator
              weeklyKwh={forecast.weeklyTotalKwh}
              optimizationSavings={optimization.weekly_savings_estimate}
            />
          </div>
        )}
      </main>
    </div>
  );
}
