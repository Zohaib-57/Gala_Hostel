"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Hotel, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export function SiteHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAdmin, isEmployee } = useAuth();

  // Do not render this public navbar inside dashboard routes (dashboard has its own layout)
  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const navItems = [
    { name: "Home", href: "/" },
    { name: "Rooms", href: "/booking" },
    { name: "Amenities", href: "/#amenities" },
    { name: "Testimonials", href: "/#testimonials" },
    { name: "Contact", href: "/contact" },
  ];

  const hasStaffAccess = isAdmin || isEmployee;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#121212]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 text-white">
          <Hotel className="h-7 w-7 text-emerald-400" />
          <span className="text-xl font-bold tracking-wide">Gala Hotel</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center space-x-8 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`text-sm font-medium transition-colors hover:text-white ${
                pathname === item.href ? "text-emerald-400" : "text-gray-300"
              }`}
            >
              {item.name}
            </Link>
          ))}

          {user && hasStaffAccess ? (
            <Link href="/dashboard">
              <Button
                variant="outline"
                className="border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
              >
                Dashboard
              </Button>
            </Link>
          ) : user ? (
            <Link href="/booking">
              <Button className="bg-emerald-600 text-white hover:bg-emerald-700">
                Book a Room
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button
                  variant="outline"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/10"
                >
                  Sign In
                </Button>
              </Link>
              <Link href="/booking">
                <Button className="bg-emerald-600 text-white hover:bg-emerald-700">
                  Book Now
                </Button>
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/10"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="border-b border-white/10 bg-[#161616] px-4 pb-6 pt-3 md:hidden">
          <div className="flex flex-col space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-base font-medium transition-colors ${
                  pathname === item.href ? "text-emerald-400" : "text-gray-200"
                }`}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-2">
              {user && hasStaffAccess ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Button className="w-full bg-emerald-600 text-white hover:bg-emerald-700">
                    Staff Dashboard
                  </Button>
                </Link>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button
                      variant="outline"
                      className="w-full border-white/20 text-white"
                    >
                      Sign In
                    </Button>
                  </Link>
                  <Link
                    href="/booking"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button className="w-full bg-emerald-600 text-white hover:bg-emerald-700">
                      Book Now
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
