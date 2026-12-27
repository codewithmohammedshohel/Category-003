"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Swal from "sweetalert2";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";

const links = [
  { href: "/dashboard/customer", label: "My Rentals" },
  { href: "/dashboard/customer/favorites", label: "Favorites" },
  { href: "/dashboard/customer/profile", label: "Profile" },
];

function Favorites() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/favorites");
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleRemove = async (id) => {
    const confirm = await Swal.fire({ title: "Remove from favorites?", icon: "warning", showCancelButton: true, confirmButtonColor: "#0f766e" });
    if (!confirm.isConfirmed) return;
    try {
      await api.delete(`/api/favorites/${id}`);
      setItems((prev) => prev.filter((f) => f._id !== id));
      Swal.fire({ icon: "success", title: "Removed", timer: 1200, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed to remove", text: err?.response?.data?.message || err.message });
    }
  };

  return (
    <DashboardShell title="Customer Dashboard" links={links}>
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">My Favorites</h2>
        {loading ? (
          <div className="py-10 flex justify-center"><span className="loading loading-spinner loading-md text-teal-700"></span></div>
        ) : items.length === 0 ? (
          <p className="text-slate-500 py-6">No favorites saved yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="text-slate-600">
                  <th>Equipment</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Location</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((f) => (
                  <tr key={f._id} className="text-sm">
                    <td>
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f.equipment?.image || "https://via.placeholder.com/60"} alt={f.equipment?.name} className="w-12 h-12 rounded-lg object-cover bg-slate-100" />
                        <span className="font-medium text-slate-900">{f.equipment?.name}</span>
                      </div>
                    </td>
                    <td>{f.equipment?.category}</td>
                    <td>${f.equipment?.price} / {String(f.equipment?.rentalType || "").toLowerCase()}</td>
                    <td>{f.equipment?.location}</td>
                    <td>
                      <div className="flex gap-2">
                        <Link href={`/equipment/${f.equipmentId}`} className="px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-medium hover:bg-teal-800">View Details</Link>
                        <button onClick={() => handleRemove(f._id)} className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium hover:bg-rose-50">Remove</button>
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

export default function FavoritesPage() {
  return (
    <PrivateRoute roles={["customer"]}>
      <Favorites />
    </PrivateRoute>
  );
}
