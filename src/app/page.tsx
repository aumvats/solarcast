"use client";

import { useState, useCallback } from "react";
import type {
  Location,
  PanelConfig,
  BatteryConfig,
  TOUConfig,
  ForecastResult,
  OptimizationResult,
} from "@/types";
import {
  DEFAULT_PANEL_CONFIG,
  DEFAULT_BATTERY_CONFIG,
  DEFAULT_TOU_CONFIG,
} from "@/types";
import { fetchForecast } from "@/lib/api/openmeteo";
import { buildForecastResult } from "@/lib/pv-model";
import { runOptimization } from "@/lib/optimization-engine";
import Navbar from "@/components/features/Navbar";
import AddressSearch from "@/components/features/AddressSearch";
import PanelConfigForm from "@/components/features/PanelConfigForm";
import BatteryConfigForm from "@/components/features/BatteryConfigForm";
import TOURateForm from "@/components/features/TOURateForm";
import ForecastChart from "@/components/features/ForecastChart";
import HourlyChart from "@/components/features/HourlyChart";
import ActionPlanPanel from "@/components/features/ActionPlanPanel";
import SavingsCalculator from "@/components/features/SavingsCalculator";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Sun, Battery, DollarSign, Loader2 } from "lucide-react";

type AppState = "landing" | "configure" | "loading" | "results" | "error";

export default function LandingPage() {
  const [state, setState] = useState<AppState>("landing");
  const [location, setLocation] = useState<Location | null>(null);
  const [panelConfig, setPanelConfig] = useState<PanelConfig>(DEFAULT_PANEL_CONFIG);
  const [batteryConfig, setBatteryConfig] = useState<BatteryConfig>(DEFAULT_BATTERY_CONFIG);
  const [touConfig, setTouConfig] = useState<TOUConfig>(DEFAULT_TOU_CONFIG);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [optimization, setOptimization] = useState<OptimizationResult | null>(null);
  const [selectedDay, setSelectedDay] = useState(0);
  const [stale, setStale] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLocationSelect = (loc: Location) => {
    setLocation(loc);
    setState("configure");
  };

  const handleShowForecast = useCallback(async () => {
    if (!location) return;
    setState("loading");
    setErrorMsg("");

    // QA: fixed missing try/catch — unhandled throws from buildForecastResult/runOptimization
    // left UI permanently stuck in "loading" state with no recovery path
    try {
      const { data, stale: isStale } = await fetchForecast(location.lat, location.lng);
      if (!data) {
        setState("error");
        setErrorMsg("Weather data is temporarily unavailable. Please try again in a few minutes.");
        return;
      }

      setStale(isStale);
      const result = buildForecastResult(data, panelConfig, location.lat);
      setForecast(result);

      const opt = runOptimization({
        days: result.days,
        battery: batteryConfig,
        tou: touConfig,
        dailyUsageEstimate: 30,
      });
      setOptimization(opt);
      setSelectedDay(0);
      setState("results");
    } catch {
      setState("error");
      setErrorMsg("An unexpected error occurred. Please try again.");
    }
  }, [location, panelConfig, batteryConfig, touConfig]);

  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main>
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 pt-20 pb-14 text-center">
        <h1 className="font-heading text-4xl md:text-5xl font-bold text-text-primary leading-tight animate-fade-up">
          Stop guessing. Start scheduling.
        </h1>
        <p className="text-lg text-text-secondary mt-4 max-w-2xl mx-auto animate-fade-up animate-delay-150">
          AI-powered solar production forecasts with actionable scheduling
          recommendations for battery owners and TOU rate planners.
        </p>
      </section>

      {/* Address search */}
      <section id="forecast" className="max-w-4xl mx-auto px-4 pb-8 animate-fade-up animate-delay-300">
        <div className="flex justify-center">
          <AddressSearch onSelect={handleLocationSelect} />
        </div>

        {location && state !== "landing" && (
          <p className="text-sm text-text-secondary text-center mt-2">
            {location.address}
          </p>
        )}
      </section>

      {/* Configuration */}
      {(state === "configure" || state === "results") && (
        <section className="max-w-4xl mx-auto px-4 pb-8 space-y-4">
          <PanelConfigForm
            value={panelConfig}
            onChange={setPanelConfig}
            compact={state === "results"}
          />
          <BatteryConfigForm value={batteryConfig} onChange={setBatteryConfig} />
          <TOURateForm value={touConfig} onChange={setTouConfig} />

          {state === "configure" && (
            <div className="flex justify-center pt-2">
              <Button onClick={handleShowForecast} className="h-12 px-8 text-base">
                <Sun size={18} className="mr-2" />
                Show My Forecast
              </Button>
            </div>
          )}

          {state === "results" && (
            <div className="flex justify-center pt-2">
              <Button onClick={handleShowForecast} variant="secondary" className="text-sm">
                Recalculate
              </Button>
            </div>
          )}
        </section>
      )}

      {/* Loading */}
      {state === "loading" && (
        <section className="max-w-4xl mx-auto px-4 py-16 text-center">
          <Loader2 size={40} className="animate-spin text-primary mx-auto" />
          <p className="text-text-secondary mt-4">
            Fetching solar forecast and calculating your production...
          </p>
        </section>
      )}

      {/* Error */}
      {state === "error" && (
        <section className="max-w-4xl mx-auto px-4 py-12">
          <Card className="p-8 text-center">
            <Sun size={40} className="text-text-secondary mx-auto mb-3" />
            <p className="text-text-primary font-medium">{errorMsg}</p>
            <Button onClick={handleShowForecast} className="mt-4">
              Try Again
            </Button>
          </Card>
        </section>
      )}

      {/* Results */}
      {state === "results" && forecast && optimization && (
        <section className="max-w-4xl mx-auto px-4 pb-16 space-y-6 stagger-children">
          {stale && (
            <div className="bg-warning/10 border border-warning/30 text-warning rounded-md px-4 py-2 text-sm">
              Using cached forecast. Live data temporarily unavailable.
            </div>
          )}

          <Card className="p-6">
            <ForecastChart
              days={forecast.days}
              bestDayIndex={forecast.bestDayIndex}
              onSelectDay={setSelectedDay}
              selectedDay={selectedDay}
            />
          </Card>

          <Card className="p-6">
            <ActionPlanPanel actions={optimization.action_plan} />
          </Card>

          {forecast.days[selectedDay] && (
            <Card className="p-6">
              <HourlyChart day={forecast.days[selectedDay]} />
            </Card>
          )}

          <SavingsCalculator
            weeklyKwh={forecast.weeklyTotalKwh}
            optimizationSavings={optimization.weekly_savings_estimate}
          />

          {/* Save CTA */}
          <Card className="p-6 text-center bg-primary/5 border-primary/20">
            <p className="font-heading font-semibold text-lg text-text-primary">
              Save your setup to get daily recommendations
            </p>
            <p className="text-sm text-text-secondary mt-1">
              Create a free account to access your dashboard and daily action plans.
            </p>
            <Button className="mt-4">Create Free Account</Button>
          </Card>
        </section>
      )}

      {/* Features section for landing state */}
      {state === "landing" && (
        <section className="max-w-4xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger-children">
            <Card className="p-6 text-center transition-all duration-normal hover:-translate-y-1 hover:shadow-md">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                <Sun size={24} className="text-primary" />
              </div>
              <h3 className="font-heading font-semibold text-text-primary">
                7-Day Solar Forecast
              </h3>
              <p className="text-sm text-text-secondary mt-2">
                Hourly production estimates based on your exact panel setup and local weather.
              </p>
            </Card>
            <Card className="p-6 text-center transition-all duration-normal hover:-translate-y-1 hover:shadow-md">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                <Battery size={24} className="text-accent" />
              </div>
              <h3 className="font-heading font-semibold text-text-primary">
                Battery Scheduling
              </h3>
              <p className="text-sm text-text-secondary mt-2">
                Know when to charge and discharge for maximum savings on TOU plans.
              </p>
            </Card>
            <Card className="p-6 text-center transition-all duration-normal hover:-translate-y-1 hover:shadow-md">
              <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-3">
                <DollarSign size={24} className="text-success" />
              </div>
              <h3 className="font-heading font-semibold text-text-primary">
                Savings Tracker
              </h3>
              <p className="text-sm text-text-secondary mt-2">
                Track your solar production value and optimization savings over time.
              </p>
            </Card>
          </div>

          {/* How it works */}
          <div className="mt-16 text-center">
            <h2 className="font-heading text-2xl font-semibold text-text-primary">
              How it works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
              <div>
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center mx-auto font-bold">
                  1
                </div>
                <p className="font-medium text-text-primary mt-3">
                  Enter your address
                </p>
                <p className="text-sm text-text-secondary mt-1">
                  We&rsquo;ll find your solar radiation data.
                </p>
              </div>
              <div>
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center mx-auto font-bold">
                  2
                </div>
                <p className="font-medium text-text-primary mt-3">
                  Configure your system
                </p>
                <p className="text-sm text-text-secondary mt-1">
                  Panel size, tilt, battery, and rate plan.
                </p>
              </div>
              <div>
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center mx-auto font-bold">
                  3
                </div>
                <p className="font-medium text-text-primary mt-3">
                  Get your action plan
                </p>
                <p className="text-sm text-text-secondary mt-1">
                  Specific scheduling recommendations, not just charts.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-8">
        <div className="max-w-4xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sun size={18} className="text-primary" />
            <span className="text-sm text-text-secondary">
              SolarCast — Solar forecasting made actionable
            </span>
          </div>
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            <a href="/pricing" className="hover:text-text-primary transition-colors duration-fast">
              Pricing
            </a>
            <span>Powered by Open-Meteo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
