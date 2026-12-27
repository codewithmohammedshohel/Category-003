"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardShell({ children, links, title }) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-64px)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{title}</h1>
          <p className="text-slate-500 mt-1">Welcome back, {user?.name || "User"}.</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <aside className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sticky top-20">
              <div className="flex items-center gap-3 p-3 mb-3 bg-slate-50 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-semibold overflow-hidden">
                  {user?.photo ? <img src={user.photo} alt={user.name} className="w-full h-full object-cover" /> : (user?.name || "U").charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 text-sm truncate">{user?.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
                </div>
              </div>
              <nav className="space-y-1">
                {links.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link key={link.href} href={link.href}
                      className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active ? "bg-teal-700 text-white" : "text-slate-700 hover:bg-slate-100"}`}>
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>
          <div className="lg:col-span-3">{children}</div>
        </div>
      </div>
    </div>
  );
}
