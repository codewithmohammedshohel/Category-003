"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";
import ProfilePage from "@/components/ProfilePage";

const links = [
  { href: "/dashboard/customer", label: "My Rentals" },
  { href: "/dashboard/customer/favorites", label: "Favorites" },
  { href: "/dashboard/customer/profile", label: "Profile" },
];

export default function CustomerProfile() {
  return (
    <PrivateRoute roles={["customer"]}>
      <DashboardShell title="Customer Dashboard" links={links}>
        <ProfilePage />
      </DashboardShell>
    </PrivateRoute>
  );
}
