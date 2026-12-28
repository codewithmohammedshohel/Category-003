"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";
import AnalyticsChart from "@/components/AnalyticsChart";

const links = [
  { href: "/dashboard/owner", label: "My Equipment" },
  { href: "/dashboard/owner/add", label: "Add Equipment" },
  { href: "/dashboard/owner/rentals", label: "My Equipment Rental" },
  { href: "/dashboard/owner/profile", label: "My Profile" },
];

function MyEquipment() {
  const [items, setItems] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [res, aRes] = await Promise.all([
        api.get("/api/my-equipment"),
        api.get("/api/owner/analytics").catch(() => ({ data: null })),
      ]);
      setItems(res.data || []);
      setAnalytics(aRes.data || null);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({ title: "Delete this equipment?", text: "This action cannot be undone.", icon: "warning", showCancelButton: true, confirmButtonColor: "#dc2626" });
    if (!confirm.isConfirmed) return;
    try {
      await api.delete(`/api/equipment/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
      Swal.fire({ icon: "success", title: "Deleted", timer: 1200, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Delete failed", text: err?.response?.data?.message || err.message });
    }
  };

  const handleEdit = async (item) => {
    const { value: formValues } = await Swal.fire({
      title: "Update Equipment",
      html: `
        <input id="swal-name" class="swal2-input" placeholder="Name" value="${item.name || ""}">
        <input id="swal-price" class="swal2-input" placeholder="Price" type="number" value="${item.price || ""}">
        <input id="swal-qty" class="swal2-input" placeholder="Available Quantity" type="number" value="${item.availableQuantity || 0}">
        <input id="swal-location" class="swal2-input" placeholder="Location" value="${item.location || ""}">
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonColor: "#0f766e",
      preConfirm: () => ({
        name: document.getElementById("swal-name").value,
        price: Number(document.getElementById("swal-price").value),
        availableQuantity: Number(document.getElementById("swal-qty").value),
        location: document.getElementById("swal-location").value,
      }),
    });
    if (!formValues) return;
    try {
      await api.patch(`/api/equipment/${item._id}`, formValues);
      Swal.fire({ icon: "success", title: "Updated", timer: 1200, showConfirmButton: false });
      load();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Update failed", text: err?.response?.data?.message || err.message });
    }
  };

  return (
    <DashboardShell title="Owner Dashboard" links={links}>
      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: "Listed Equipment", value: analytics.totalListedEquipment },
            { label: "Completed Rentals", value: analytics.completedRentals },
            { label: "Total Earnings", value: `$${Number(analytics.totalEarnings).toFixed(2)}` },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-4">
              <p className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      <AnalyticsChart
        title="Monthly Earnings"
        data={analytics?.monthlyEarnings || []}
        primaryKey="earnings"
        primaryLabel="Earnings ($)"
        secondaryKey="count"
        secondaryLabel="Payments"
      />

      <div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">My Equipment</h2>
        {loading ? (
          <div className="py-10 flex justify-center"><span className="loading loading-spinner loading-md text-teal-700"></span></div>
        ) : items.length === 0 ? (
          <p className="text-slate-500 py-6">You haven&apos;t added any equipment yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="text-slate-600">
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="text-sm">
                    <td className="font-medium text-slate-900">{item.name}</td>
                    <td>{item.category}</td>
                    <td>${item.price}</td>
                    <td>{item.availableQuantity}</td>
                    <td>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${item.status === "approved" ? "bg-emerald-100 text-emerald-700" : item.status === "rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => handleEdit(item)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-medium hover:bg-slate-900">Update</button>
                        <button onClick={() => handleDelete(item._id)} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50">Delete</button>
                        <a href={`/equipment/${item._id}`} className="px-3 py-1.5 rounded-lg border border-teal-200 text-teal-700 text-xs font-medium hover:bg-teal-50">View</a>
                      </div>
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

export default function OwnerDashboardPage() {
  return (
    <PrivateRoute roles={["owner"]}>
      <MyEquipment />
    </PrivateRoute>
  );
}
