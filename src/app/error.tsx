"use client";

import Button from "@/components/ui/Button";
import { Sun } from "lucide-react";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <Sun size={48} className="text-primary mx-auto mb-4" />
        <h2 className="font-heading text-2xl font-bold text-text-primary">
          Something went wrong
        </h2>
        <p className="text-text-secondary mt-2">
          An unexpected error occurred. Please try again.
        </p>
        <Button onClick={reset} className="mt-6">
          Try Again
        </Button>
      </div>
    </div>
  );
}
