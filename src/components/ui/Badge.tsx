type BadgeVariant = "Great" | "Good" | "Low" | "pro";

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  Great: "bg-success/10 text-success",
  Good: "bg-primary/10 text-primary",
  Low: "bg-gray-200 text-text-secondary",
  pro: "bg-primary/10 text-primary",
};

export default function Badge({ variant, children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center h-6 px-2.5 rounded-full text-xs font-semibold ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
