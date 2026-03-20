import Link from "next/link";
import { Sun } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <Sun size={48} className="text-primary mx-auto mb-4" />
        <h2 className="font-heading text-2xl font-bold text-text-primary">
          Page not found
        </h2>
        <p className="text-text-secondary mt-2">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center h-10 px-6 mt-6 rounded-sm font-semibold text-sm bg-primary text-white hover:bg-[#C2690A] transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
