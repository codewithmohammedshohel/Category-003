"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";

const links = [
  { href: "/dashboard/admin", label: "All Users" },
  { href: "/dashboard/admin/equipment", label: "All Equipment" },
  { href: "/dashboard/admin/rentals", label: "All Rentals" },
  { href: "/dashboard/admin/profile", label: "My Profile" },
];

function AdminEquipment() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/equipment");
      setItems(res.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    try {
      await api.patch(`/api/equipment/${id}/status`, { status });
      Swal.fire({ icon: "success", title: `Equipment ${status}`, timer: 1200, showConfirmButton: false });
      load();
    } catch (err) {
      Swal.fire({ icon: "error", title: "Action failed", text: err?.response?.data?.message || err.message });
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({ title: "Delete this equipment?", icon: "warning", showCancelButton: true, confirmButtonColor: "#dc2626" });
    if (!confirm.isConfirmed) return;
    try {
      await api.delete(`/api/equipment/${id}`);
      setItems((prev) => prev.filter((i) => i._id !== id));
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
        <input id="swal-qty" class="swal2-input" placeholder="Quantity" type="number" value="${item.availableQuantity || 0}">
        <input id="swal-location" class="swal2-input" placeholder="Location" value="${item.location || ""}">
      `,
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
    <DashboardShell title="Admin Dashboard" links={links}>
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">All Equipment</h2>
        {loading ? (
          <div className="py-10 flex justify-center"><span className="loading loading-spinner loading-md text-teal-700"></span></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="text-slate-600">
                  <th>Name</th>
                  <th>Owner</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} className="text-sm">
                    <td className="font-medium text-slate-900">{item.name}</td>
                    <td>
                      <p>{item.ownerName}</p>
                      <p className="text-xs text-slate-500">{item.ownerEmail}</p>
                    </td>
                    <td>{item.category}</td>
                    <td>${item.price}</td>
                    <td>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${item.status === "approved" ? "bg-emerald-100 text-emerald-700" : item.status === "rejected" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"}`}>{item.status}</span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => setStatus(item._id, "approved")} className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium">Approve</button>
                        <button onClick={() => setStatus(item._id, "rejected")} className="px-2.5 py-1.5 rounded-lg bg-amber-500 text-white text-xs font-medium">Reject</button>
                        <button onClick={() => handleEdit(item)} className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-white text-xs font-medium">Update</button>
                        <button onClick={() => handleDelete(item._id)} className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-medium">Delete</button>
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

export default function AdminEquipmentPage() {
  return (
    <PrivateRoute roles={["admin"]}>
      <AdminEquipment />
    </PrivateRoute>
  );
}
