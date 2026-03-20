"use client";

import type { ActionItem } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Zap, AlertTriangle, Leaf } from "lucide-react";

interface ActionPlanPanelProps {
  actions: ActionItem[];
  isPro?: boolean;
}

const borderColors: Record<string, string> = {
  solar: "border-l-primary",
  warning: "border-l-warning",
  savings: "border-l-accent",
};

const icons: Record<string, React.ReactNode> = {
  solar: <Zap size={18} className="text-primary" />,
  warning: <AlertTriangle size={18} className="text-warning" />,
  savings: <Leaf size={18} className="text-accent" />,
};

export default function ActionPlanPanel({ actions, isPro }: ActionPlanPanelProps) {
  if (actions.length === 0) return null;

  return (
    <div>
      <h3 className="font-heading font-semibold text-lg text-text-primary mb-3">
        {isPro ? "Today\u2019s Action Plan" : "Action Plan"}
      </h3>
      <div className="space-y-2">
        {actions.map((action, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 p-4 rounded-md border-l-4 bg-[#FFFBEB] transition-colors duration-fast hover:bg-[#FFF8E1] ${borderColors[action.type] || "border-l-primary"}`}
          >
            <div className="mt-0.5">{icons[action.type] || icons.solar}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-text-secondary uppercase tracking-wide">
                  {action.time_window}
                </span>
              </div>
              <p className="text-sm font-medium text-text-primary mt-0.5">
                {action.action}
              </p>
              <p className="text-xs text-text-secondary mt-0.5">
                {action.reason}
              </p>
              {action.estimated_savings !== undefined && action.estimated_savings > 0 && (
                <span className="inline-block mt-1 text-xs font-semibold text-accent bg-[#ECFDF5] px-2 py-0.5 rounded-full">
                  Est. savings: {formatCurrency(action.estimated_savings)}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
