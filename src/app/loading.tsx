import { Sun } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-center">
        <Sun size={40} className="text-primary mx-auto animate-spin" />
        <p className="text-text-secondary mt-4">Loading...</p>
      </div>
    </div>
  );
}
