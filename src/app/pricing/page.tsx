import type { Metadata } from "next";
import Link from "next/link";
import { Sun, Check } from "lucide-react";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Navbar from "@/components/features/Navbar";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for SolarCast. Start free, upgrade to Pro for battery scheduling and TOU optimization.",
};

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  ctaVariant: "primary" | "secondary";
  popular?: boolean;
  comingSoon?: boolean;
}

const plans: Plan[] = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description:
      "Perfect for homeowners who want a quick weekly solar forecast.",
    features: [
      "1 saved location",
      "7-day production forecast",
      "Hourly and daily breakdown",
      "Weather overlay",
      "Production quality badges",
      "\"Best day this week\" callout",
      "Simple savings estimate",
      "No account required for first forecast",
    ],
    cta: "Get Started Free",
    ctaVariant: "secondary",
  },
  {
    name: "Pro",
    price: "$9",
    period: "/month",
    description:
      "For battery owners on TOU plans who want to maximize savings.",
    features: [
      "Everything in Free",
      "Battery charge scheduling",
      "TOU rate optimization",
      "Daily Action Plan",
      "Optimization savings tracker",
      "3 saved locations",
      "14-day extended forecast",
      "Historical production analysis",
      "CSV data export",
    ],
    cta: "Upgrade to Pro",
    ctaVariant: "primary",
    popular: true,
  },
  {
    name: "Business",
    price: "$29",
    period: "/month",
    description:
      "For solar installers managing multiple customer systems.",
    features: [
      "Everything in Pro",
      "Up to 50 locations",
      "Portfolio overview dashboard",
      "Customer-facing forecast emails",
      "Bulk CSV export",
      "Shareable forecast links",
      "Priority email support",
    ],
    cta: "Contact Sales",
    ctaVariant: "secondary",
    comingSoon: true,
  },
];

function PlanCta({ plan }: { plan: Plan }) {
  if (plan.comingSoon) {
    return (
      <Button variant="secondary" disabled className="w-full">
        {plan.cta}
      </Button>
    );
  }
  if (plan.name === "Free") {
    return (
      <Link href="/#forecast" className="w-full">
        <Button variant={plan.ctaVariant} className="w-full">
          {plan.cta}
        </Button>
      </Link>
    );
  }
  return (
    <Button variant={plan.ctaVariant} className="w-full">
      {plan.cta}
    </Button>
  );
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-text-primary animate-fade-up">
            Simple, transparent pricing
          </h1>
          <p className="text-lg text-text-secondary mt-3 max-w-xl mx-auto animate-fade-up animate-delay-150">
            Start free. Upgrade when you need battery scheduling and TOU optimization.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger-children">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={`p-6 flex flex-col transition-all duration-normal hover:-translate-y-1 hover:shadow-md ${
                plan.popular
                  ? "border-primary ring-2 ring-primary/20 relative"
                  : ""
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-heading font-semibold text-lg text-text-primary">
                  {plan.name}
                </h3>
                {plan.popular && <Badge variant="pro">Most Popular</Badge>}
                {plan.comingSoon && (
                  <Badge variant="Low">Coming Soon</Badge>
                )}
              </div>
              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-3xl font-heading font-bold text-text-primary">
                  {plan.price}
                </span>
                <span className="text-text-secondary">{plan.period}</span>
              </div>
              <p className="text-sm text-text-secondary mb-6">
                {plan.description}
              </p>
              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check
                      size={16}
                      className="text-accent mt-0.5 shrink-0"
                    />
                    <span className="text-sm text-text-primary">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>
              <PlanCta plan={plan} />
            </Card>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-4xl mx-auto px-4 text-center text-sm text-text-secondary">
          <Sun size={18} className="text-primary inline-block mr-1.5 -mt-0.5" />
          SolarCast — Solar forecasting made actionable. Powered by Open-Meteo.
        </div>
      </footer>
    </div>
  );
}
