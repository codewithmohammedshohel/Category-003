"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";

const links = [
  { href: "/dashboard/owner", label: "My Equipment" },
  { href: "/dashboard/owner/add", label: "Add Equipment" },
  { href: "/dashboard/owner/rentals", label: "My Equipment Rental" },
  { href: "/dashboard/owner/profile", label: "My Profile" },
];

function OwnerRentals() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/bookings/owner")
      .then((res) => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Owner Dashboard" links={links}>
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">My Equipment Rentals</h2>
        {loading ? (
          <div className="py-10 flex justify-center"><span className="loading loading-spinner loading-md text-teal-700"></span></div>
        ) : items.length === 0 ? (
          <p className="text-slate-500 py-6">No rental requests/bookings for your equipment yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="text-slate-600">
                  <th>Customer</th>
                  <th>Equipment</th>
                  <th>Duration</th>
                  <th>Qty</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b) => (
                  <tr key={b._id} className="text-sm">
                    <td>
                      <p className="font-medium text-slate-900">{b.customerName}</p>
                      <p className="text-xs text-slate-500">{b.customerEmail}</p>
                    </td>
                    <td>{b.equipmentName}</td>
                    <td>{b.startDate} → {b.endDate}</td>
                    <td>{b.quantity}</td>
                    <td>${Number(b.totalAmount).toFixed(2)}</td>
                    <td><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${b.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{b.paymentStatus}</span></td>
                    <td><span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${b.bookingStatus === "confirmed" ? "bg-teal-100 text-teal-700" : "bg-slate-100 text-slate-700"}`}>{b.bookingStatus}</span></td>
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

export default function OwnerRentalsPage() {
  return (
    <PrivateRoute roles={["owner"]}>
      <OwnerRentals />
    </PrivateRoute>
  );
}
