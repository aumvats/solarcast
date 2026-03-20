"use client";

import { useState } from "react";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

interface SavingsCalculatorProps {
  weeklyKwh: number;
  optimizationSavings?: number;
}

export default function SavingsCalculator({
  weeklyKwh,
  optimizationSavings = 0,
}: SavingsCalculatorProps) {
  const [rate, setRate] = useState(0.12);

  const weeklyValue = weeklyKwh * rate;
  const monthlyValue = weeklyValue * (30 / 7);

  return (
    <Card className="p-6">
      <h3 className="font-heading font-semibold text-lg text-text-primary mb-4">
        Savings Estimate
      </h3>
      <div className="flex items-end gap-4 mb-4">
        <div className="w-40">
          <Input
            label="Your rate ($/kWh)"
            type="number"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
          />
        </div>
        <p className="text-sm text-text-secondary pb-2">
          Average US residential rate: $0.12/kWh
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-bg rounded-md p-4">
          <p className="text-xs text-text-secondary uppercase tracking-wide">
            This week
          </p>
          <p className="text-2xl font-heading font-bold text-text-primary mt-1">
            {formatCurrency(weeklyValue)}
          </p>
          <p className="text-xs text-text-secondary">
            {weeklyKwh.toFixed(1)} kWh
          </p>
        </div>
        <div className="bg-bg rounded-md p-4">
          <p className="text-xs text-text-secondary uppercase tracking-wide">
            Monthly est.
          </p>
          <p className="text-2xl font-heading font-bold text-text-primary mt-1">
            {formatCurrency(monthlyValue)}
          </p>
        </div>
        {optimizationSavings > 0 && (
          <div className="bg-[#ECFDF5] rounded-md p-4">
            <p className="text-xs text-accent uppercase tracking-wide">
              Optimization savings
            </p>
            <p className="text-2xl font-heading font-bold text-accent mt-1">
              +{formatCurrency(optimizationSavings)}
            </p>
            <p className="text-xs text-text-secondary">from recommendations</p>
          </div>
        )}
      </div>
    </Card>
  );
}
