"use client";

import type { BatteryConfig } from "@/types";
import Input from "@/components/ui/Input";
import Toggle from "@/components/ui/Toggle";
import Card from "@/components/ui/Card";

interface BatteryConfigFormProps {
  value: BatteryConfig;
  onChange: (config: BatteryConfig) => void;
}

export default function BatteryConfigForm({ value, onChange }: BatteryConfigFormProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-lg text-text-primary">
          Battery Storage
        </h3>
        <Toggle
          checked={value.enabled}
          onChange={(checked) => onChange({ ...value, enabled: checked })}
          label="I have a battery"
        />
      </div>
      {value.enabled && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Capacity (kWh)"
            type="number"
            step="0.5"
            value={value.capacity_kwh}
            onChange={(e) =>
              onChange({ ...value, capacity_kwh: parseFloat(e.target.value) || 0 })
            }
          />
          <Input
            label="Min Reserve (%)"
            type="number"
            step="5"
            value={value.reserve_pct}
            onChange={(e) =>
              onChange({ ...value, reserve_pct: parseFloat(e.target.value) || 0 })
            }
          />
          <Input
            label="Charge Rate (kW)"
            type="number"
            step="0.5"
            value={value.charge_rate_kw}
            onChange={(e) =>
              onChange({ ...value, charge_rate_kw: parseFloat(e.target.value) || 0 })
            }
          />
        </div>
      )}
    </Card>
  );
}
