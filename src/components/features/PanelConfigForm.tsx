"use client";

import { useState } from "react";
import type { PanelConfig } from "@/types";
import { DEFAULT_PANEL_CONFIG } from "@/types";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";

interface PanelConfigFormProps {
  value: PanelConfig;
  onChange: (config: PanelConfig) => void;
  compact?: boolean;
}

export default function PanelConfigForm({
  value,
  onChange,
  compact = false,
}: PanelConfigFormProps) {
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (field: string, val: number): string => {
    switch (field) {
      case "system_kw":
        if (val < 0.5 || val > 100) return "Must be 0.5–100 kW";
        break;
      case "tilt":
        if (val < 0 || val > 90) return "Must be 0°–90°";
        break;
      case "azimuth":
        if (val < 0 || val > 360) return "Must be 0°–360°";
        break;
      case "efficiency":
        if (val < 0.05 || val > 0.35) return "Must be 5%–35%";
        break;
    }
    return "";
  };

  const handleField = (field: keyof PanelConfig, raw: string) => {
    const val = parseFloat(raw);
    if (isNaN(val)) return;
    const err = validate(field, field === "efficiency" ? val / 100 : val);
    setErrors((prev) => ({ ...prev, [field]: err }));
    onChange({
      ...value,
      [field]: field === "efficiency" ? val / 100 : val,
    });
  };

  return (
    <Card className={compact ? "p-4" : "p-6"}>
      <h3 className="font-heading font-semibold text-lg text-text-primary mb-4">
        Solar Panel Configuration
      </h3>
      <div className={`grid gap-4 ${compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4"}`}>
        <Input
          label="System Size (kW)"
          type="number"
          step="0.1"
          value={value.system_kw}
          onChange={(e) => handleField("system_kw", e.target.value)}
          error={errors.system_kw}
        />
        <Input
          label="Tilt Angle (°)"
          type="number"
          step="1"
          value={value.tilt}
          onChange={(e) => handleField("tilt", e.target.value)}
          error={errors.tilt}
        />
        <Input
          label="Orientation (°)"
          type="number"
          step="1"
          value={value.azimuth}
          onChange={(e) => handleField("azimuth", e.target.value)}
          error={errors.azimuth}
          placeholder="180 = South"
        />
        <Input
          label="Efficiency (%)"
          type="number"
          step="0.5"
          value={Math.round(value.efficiency * 100)}
          onChange={(e) => handleField("efficiency", e.target.value)}
          error={errors.efficiency}
        />
      </div>
      {!compact && (
        <p className="text-xs text-text-secondary mt-3">
          Defaults: {DEFAULT_PANEL_CONFIG.system_kw} kW, {DEFAULT_PANEL_CONFIG.tilt}° tilt, south-facing, {DEFAULT_PANEL_CONFIG.efficiency * 100}% efficiency
        </p>
      )}
    </Card>
  );
}
