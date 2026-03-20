"use client";

import { useState } from "react";
import type { TOUConfig } from "@/types";
import { TOU_TEMPLATES } from "@/lib/tou-templates";
import { formatHour } from "@/lib/utils";
import Input from "@/components/ui/Input";
import Toggle from "@/components/ui/Toggle";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

interface TOURateFormProps {
  value: TOUConfig;
  onChange: (config: TOUConfig) => void;
}

export default function TOURateForm({ value, onChange }: TOURateFormProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplate(templateId);
    if (templateId === "") {
      onChange({ ...value, schedule: [] });
      return;
    }
    const template = TOU_TEMPLATES.find((t) => t.id === templateId);
    if (template) {
      onChange({ ...value, schedule: template.schedule });
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-lg text-text-primary">
          Electricity Rate
        </h3>
        <Toggle
          checked={value.enabled}
          onChange={(checked) => onChange({ ...value, enabled: checked })}
          label="I&rsquo;m on a TOU plan"
        />
      </div>

      {!value.enabled ? (
        <Input
          label="Flat Rate ($/kWh)"
          type="number"
          step="0.01"
          value={value.flat_rate}
          onChange={(e) =>
            onChange({ ...value, flat_rate: parseFloat(e.target.value) || 0 })
          }
        />
      ) : (
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-text-primary block mb-1.5">
              Select your utility
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="h-10 px-3 w-full rounded-sm bg-surface border border-border text-text-primary focus:outline-none focus:border-primary focus:ring-[3px] focus:ring-primary/[.12]"
            >
              <option value="">Custom schedule...</option>
              {TOU_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.utility} — {t.name} ({t.state})
                </option>
              ))}
            </select>
          </div>

          {value.schedule.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-text-primary">Rate windows:</p>
              {value.schedule.map((window, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-sm bg-bg border border-border"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant={window.label === "Peak" ? "Low" : "Great"}>
                      {window.label}
                    </Badge>
                    <span className="text-sm text-text-secondary">
                      {formatHourRange(window.hours)}
                    </span>
                  </div>
                  <span className="text-sm font-semibold text-text-primary">
                    ${window.rate.toFixed(2)}/kWh
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function formatHourRange(hours: number[]): string {
  if (hours.length === 0) return "";
  const sorted = [...hours].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start = sorted[0];
  let prev = sorted[0];

  for (let i = 1; i <= sorted.length; i++) {
    if (i < sorted.length && sorted[i] === prev + 1) {
      prev = sorted[i];
    } else {
      const endHour = (prev + 1) % 24;
      ranges.push(`${formatHour(start)}–${formatHour(endHour)}`);
      if (i < sorted.length) {
        start = sorted[i];
        prev = sorted[i];
      }
    }
  }
  return ranges.join(", ");
}
