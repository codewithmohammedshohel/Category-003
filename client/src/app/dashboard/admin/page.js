"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";
import AnalyticsChart from "@/components/AnalyticsChart";

const links = [
  { href: "/dashboard/admin", label: "All Users" },
  { href: "/dashboard/admin/equipment", label: "All Equipment" },
  { href: "/dashboard/admin/rentals", label: "All Rentals" },
  { href: "/dashboard/admin/profile", label: "My Profile" },
];

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [uRes, aRes] = await Promise.all([api.get("/api/users"), api.get("/api/admin/analytics")]);
      setUsers(uRes.data || []);
      setAnalytics(aRes.data || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRoleChange = async (id, role) => {
    try {
      await api.patch(`/api/users/role/${id}`, { role });
      Swal.fire({ icon: "success", title: "Role updated", timer: 1200, showConfirmButton: false });
      load();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed to update role", text: err?.response?.data?.message || err.message });
    }
  };

  return (
    <DashboardShell title="Admin Dashboard" links={links}>
      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
          {[
            { label: "Users", value: analytics.totalUsers },
            { label: "Equipment", value: analytics.totalEquipment },
            { label: "Bookings", value: analytics.totalBookings },
            { label: "Pending", value: analytics.pendingApprovals },
            { label: "Completed", value: analytics.completedRentals },
            { label: "Revenue", value: `$${Number(analytics.totalRevenue).toFixed(0)}` },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      <AnalyticsChart
        title="Monthly Bookings & Revenue"
        data={analytics?.monthlyBookings || []}
        primaryKey="count"
        primaryLabel="Bookings"
        secondaryKey="revenue"
        secondaryLabel="Revenue ($)"
      />

      <div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">All Users</h2>
        {loading ? (
          <div className="py-10 flex justify-center"><span className="loading loading-spinner loading-md text-teal-700"></span></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="text-slate-600">
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Registered</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="text-sm">
                    <td className="font-medium text-slate-900">{u.name}</td>
                    <td>{u.email}</td>
                    <td className="capitalize">{u.role}</td>
                    <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "-"}</td>
                    <td>
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
                      >
                        <option value="customer">Customer</option>
                        <option value="owner">Owner</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}

export default function AdminUsersPage() {
  return (
    <PrivateRoute roles={["admin"]}>
      <AdminUsers />
    </PrivateRoute>
  );
}
