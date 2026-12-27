"use client";

import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";
import ProfilePage from "@/components/ProfilePage";

const links = [
  { href: "/dashboard/owner", label: "My Equipment" },
  { href: "/dashboard/owner/add", label: "Add Equipment" },
  { href: "/dashboard/owner/rentals", label: "My Equipment Rental" },
  { href: "/dashboard/owner/profile", label: "My Profile" },
];

export default function OwnerProfile() {
  return (
    <PrivateRoute roles={["owner"]}>
      <DashboardShell title="Owner Dashboard" links={links}>
        <ProfilePage />
      </DashboardShell>
    </PrivateRoute>
  );
}
