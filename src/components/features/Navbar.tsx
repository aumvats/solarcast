"use client";

import { useState } from "react";
import Link from "next/link";
import { Sun, Menu, X } from "lucide-react";
import Button from "@/components/ui/Button";

interface NavbarProps {
  showAuth?: boolean;
}

export default function Navbar({ showAuth = true }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-30 bg-surface/80 backdrop-blur border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <Sun size={24} className="text-primary transition-transform duration-normal group-hover:rotate-45" />
          <span className="font-heading font-bold text-lg text-text-primary">
            SolarCast
          </span>
        </Link>
        {showAuth && (
          <>
            {/* Desktop nav */}
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/pricing">
                <Button variant="ghost" className="text-sm">
                  Pricing
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="secondary" className="text-sm">
                  Sign In
                </Button>
              </Link>
              <Link href="#forecast">
                <Button className="text-sm">Get Started Free</Button>
              </Link>
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="sm:hidden p-2 text-text-secondary hover:text-text-primary transition-colors duration-fast"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </>
        )}
      </div>

      {/* Mobile menu */}
      {showAuth && mobileOpen && (
        <div className="sm:hidden border-t border-border bg-surface animate-fade-in">
          <div className="px-4 py-3 flex flex-col gap-2">
            <Link href="/pricing" onClick={() => setMobileOpen(false)}>
              <Button variant="ghost" className="w-full text-sm justify-start">
                Pricing
              </Button>
            </Link>
            <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
              <Button variant="secondary" className="w-full text-sm">
                Sign In
              </Button>
            </Link>
            <Link href="#forecast" onClick={() => setMobileOpen(false)}>
              <Button className="w-full text-sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
