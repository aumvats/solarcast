"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { UserConfig, Location } from "@/types";
import { DEFAULT_USER_CONFIG } from "@/types";
import { getCache, setCache } from "@/lib/storage";
import { useToast } from "@/components/ui/Toast";
import AddressSearch from "@/components/features/AddressSearch";
import PanelConfigForm from "@/components/features/PanelConfigForm";
import BatteryConfigForm from "@/components/features/BatteryConfigForm";
import TOURateForm from "@/components/features/TOURateForm";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Sun, MapPin } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [config, setConfig] = useState<UserConfig>(DEFAULT_USER_CONFIG);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = getCache<UserConfig>("sc_config");
    if (saved) setConfig(saved);
    setLoaded(true);
  }, []);

  const handleSave = () => {
    setCache("sc_config", config, 365 * 24 * 60 * 60 * 1000);
    showToast("Configuration saved. Forecasts recalculated.", "success");
    router.push("/dashboard");
  };

  const handleLocation = (loc: Location) => {
    setConfig((prev) => ({ ...prev, location: loc }));
  };

  if (!loaded) return null;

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
          <Link href="/dashboard">
            <Button variant="ghost" className="text-sm">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-6 stagger-children">
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          Settings
        </h1>

        {/* Location */}
        <Card className="p-6">
          <h3 className="font-heading font-semibold text-lg text-text-primary mb-4">
            Location
          </h3>
          {config.location && (
            <div className="flex items-center gap-2 mb-3 p-3 bg-bg rounded-md">
              <MapPin size={16} className="text-primary" />
              <span className="text-sm text-text-primary">
                {config.location.address}
              </span>
              <span className="text-xs text-text-secondary ml-auto">
                ({config.location.lat.toFixed(4)}, {config.location.lng.toFixed(4)})
              </span>
            </div>
          )}
          <AddressSearch
            onSelect={handleLocation}
            defaultValue={config.location?.address || ""}
          />
        </Card>

        {/* Panel config */}
        <PanelConfigForm
          value={config.panel}
          onChange={(panel) => setConfig((prev) => ({ ...prev, panel }))}
        />

        {/* Battery config */}
        <BatteryConfigForm
          value={config.battery}
          onChange={(battery) => setConfig((prev) => ({ ...prev, battery }))}
        />

        {/* TOU config */}
        <TOURateForm
          value={config.tou}
          onChange={(tou) => setConfig((prev) => ({ ...prev, tou }))}
        />

        {/* Live preview */}
        <Card className="p-6 bg-bg">
          <h3 className="font-heading font-semibold text-text-primary mb-2">
            Estimated Output (Clear Day)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-text-secondary">Peak summer</p>
              <p className="text-xl font-heading font-bold text-text-primary">
                ~{(config.panel.system_kw * 5.5 * 0.8).toFixed(0)} kWh/day
              </p>
            </div>
            <div>
              <p className="text-xs text-text-secondary">Overcast winter</p>
              <p className="text-xl font-heading font-bold text-text-primary">
                ~{(config.panel.system_kw * 1.5 * 0.8).toFixed(0)} kWh/day
              </p>
            </div>
          </div>
        </Card>

        <div className="flex items-center gap-3">
          <Button onClick={handleSave} className="flex-1 h-12">
            Save Changes
          </Button>
          <Link href="/dashboard">
            <Button variant="secondary" className="h-12">
              Cancel
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
