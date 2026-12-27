"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";
import ProfilePage from "@/components/ProfilePage";

const links = [
  { href: "/dashboard/admin", label: "All Users" },
  { href: "/dashboard/admin/equipment", label: "All Equipment" },
  { href: "/dashboard/admin/rentals", label: "All Rentals" },
  { href: "/dashboard/admin/profile", label: "My Profile" },
];

export default function AdminProfile() {
  return (
    <PrivateRoute roles={["admin"]}>
      <DashboardShell title="Admin Dashboard" links={links}>
        <ProfilePage />
      </DashboardShell>
    </PrivateRoute>
  );
}
