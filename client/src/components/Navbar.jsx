"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { FaTools } from "react-icons/fa";
import ThemeToggle from "./ThemeToggle";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/all-equipment", label: "All Equipment" },
  { href: "/about", label: "About Us" },
  { href: "/how-it-works", label: "How It Works" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const dashboardHref = user ? `/dashboard/${user.role === "admin" ? "admin" : user.role === "owner" ? "owner" : "customer"}` : "/login";

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-teal-700 text-white flex items-center justify-center">
              <FaTools size={18} />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">
              Equip<span className="text-teal-700">Rent</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "text-teal-700 bg-teal-50"
                    : "text-slate-600 hover:text-teal-700 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user && (
              <Link
                href={dashboardHref}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname.startsWith("/dashboard")
                    ? "text-teal-700 bg-teal-50"
                    : "text-slate-600 hover:text-teal-700 hover:bg-slate-50"
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 mr-1">
                  <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center text-sm font-semibold overflow-hidden">
                    {user.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      (user.name || "U").charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="text-sm text-slate-700 max-w-[120px] truncate">{user.name}</span>
                </div>
                <ThemeToggle />
                <button
                  onClick={logout}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 hover:text-teal-700 transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 transition-colors"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`block px-3 py-2 rounded-md text-sm font-medium ${
                isActive(link.href) ? "text-teal-700 bg-teal-50" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href={dashboardHref}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Dashboard
            </Link>
          )}
          <div className="pt-2 border-t border-slate-100 flex gap-2">
            {user ? (
              <button
                onClick={() => { logout(); setOpen(false); }}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium"
              >
                Logout
              </button>
            ) : (
              <>
                <Link href="/login" onClick={() => setOpen(false)} className="flex-1 text-center px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="flex-1 text-center px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
