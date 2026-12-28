"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";

const links = [
  { href: "/dashboard/customer", label: "My Rentals" },
  { href: "/dashboard/customer/favorites", label: "Favorites" },
  { href: "/dashboard/customer/profile", label: "Profile" },
];

function MyRentals() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/bookings/my")
      .then((res) => {
        const data = res.data;
        setItems(Array.isArray(data) ? data : (data?.items || []));
      })
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Customer Dashboard" links={links}>
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">My Rentals</h2>
        {loading ? (
          <div className="py-10 flex justify-center"><span className="loading loading-spinner loading-md text-teal-700"></span></div>
        ) : items.length === 0 ? (
          <p className="text-slate-500 py-6">You have no rentals yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="text-slate-600">
                  <th>Equipment</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Booking Date</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((b) => (
                  <tr key={b._id} className="text-sm">
                    <td className="font-medium text-slate-900">{b.equipmentName}</td>
                    <td>{b.startDate}</td>
                    <td>{b.endDate}</td>
                    <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                    <td>${Number(b.totalAmount).toFixed(2)}</td>
                    <td>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${b.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${b.bookingStatus === "confirmed" ? "bg-teal-100 text-teal-700" : b.bookingStatus === "completed" ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"}`}>
                        {b.bookingStatus}
                      </span>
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

export default function CustomerDashboardPage() {
  return (
    <PrivateRoute roles={["customer"]}>
      <MyRentals />
    </PrivateRoute>
  );
}
