"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { FaMapMarkerAlt, FaHeart, FaTag, FaUser, FaCalendarAlt } from "react-icons/fa";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import PrivateRoute from "@/components/PrivateRoute";

function EquipmentDetailsContent() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    startDate: "",
    endDate: "",
    quantity: 1,
    contactNumber: "",
    deliveryAddress: "",
    notes: "",
  });

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/api/equipment/${id}`);
        setItem(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  const calcDays = () => {
    if (!form.startDate || !form.endDate) return 0;
    const s = new Date(form.startDate);
    const e = new Date(form.endDate);
    const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  const calcTotal = () => {
    if (!item) return 0;
    const days = calcDays();
    if (days <= 0) return 0;
    let units = days;
    if (item.rentalType === "Weekly") units = Math.max(1, Math.ceil(days / 7));
    if (item.rentalType === "Monthly") units = Math.max(1, Math.ceil(days / 30));
    return Number(item.price) * units * Number(form.quantity || 1);
  };

  const handleFavorite = async () => {
    if (!user) return router.push("/login");
    if (user.role !== "customer") {
      Swal.fire({ icon: "info", title: "Only customers can save favorites" });
      return;
    }
    try {
      await api.post("/api/favorites", { equipmentId: item._id });
      Swal.fire({ icon: "success", title: "Added to favorites", timer: 1400, showConfirmButton: false });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Could not add favorite", text: err?.response?.data?.message || err.message });
    }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    if (!user || user.role !== "customer") {
      Swal.fire({ icon: "info", title: "Please login as a customer to book" });
      return;
    }
    const days = calcDays();
    if (days <= 0) {
      Swal.fire({ icon: "error", title: "Invalid dates", text: "End date must be after start date." });
      return;
    }
    const qty = Number(form.quantity);
    if (qty < 1 || qty > Number(item.availableQuantity)) {
      Swal.fire({ icon: "error", title: "Invalid quantity", text: "Requested quantity is not available." });
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post("/api/create-checkout-session", {
        equipmentId: item._id,
        startDate: form.startDate,
        endDate: form.endDate,
        quantity: qty,
        contactNumber: form.contactNumber,
        deliveryAddress: form.deliveryAddress,
        notes: form.notes,
      });
      window.location.href = res.data.url;
    } catch (err) {
      Swal.fire({ icon: "error", title: "Booking failed", text: err?.response?.data?.message || err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="min-h-[60vh] flex items-center justify-center"><span className="loading loading-spinner loading-lg text-teal-700"></span></div>;
  }
  if (!item) {
    return <div className="min-h-[60vh] flex items-center justify-center"><p className="text-slate-600">Equipment not found.</p></div>;
  }

  const total = calcTotal();
  const days = calcDays();

  return (
    <div className="bg-slate-50 min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <div className="bg-slate-100 min-h-[340px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop"} alt={item.name} className="w-full h-full object-cover min-h-[340px]" />
            </div>
            <div className="p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold">{item.category}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${Number(item.availableQuantity) > 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                  {Number(item.availableQuantity) > 0 ? "Available" : "Unavailable"}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-slate-900">{item.name}</h1>
              <p className="mt-3 text-slate-600 leading-7">{item.description}</p>

              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-slate-500">Rental Price</p>
                  <p className="text-xl font-bold text-teal-700 mt-1">${item.price} <span className="text-sm font-medium text-slate-500">/ {String(item.rentalType).toLowerCase()}</span></p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-slate-500">Available Quantity</p>
                  <p className="text-xl font-bold text-slate-900 mt-1">{item.availableQuantity}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-slate-500 flex items-center gap-2"><FaMapMarkerAlt className="text-teal-600" /> Location</p>
                  <p className="font-medium text-slate-900 mt-1">{item.location}</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="text-slate-500 flex items-center gap-2"><FaTag className="text-teal-600" /> Condition</p>
                  <p className="font-medium text-slate-900 mt-1">{item.condition || "N/A"}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="text-sm text-slate-500 mb-2">Owner</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center font-semibold overflow-hidden">
                    {item.ownerPhoto ? <img src={item.ownerPhoto} alt={item.ownerName} className="w-full h-full object-cover" /> : <FaUser />}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{item.ownerName || "Owner"}</p>
                    <p className="text-sm text-slate-500">{item.ownerEmail}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={handleFavorite} className="px-5 py-2.5 rounded-lg border border-rose-200 text-rose-600 font-medium hover:bg-rose-50 transition-colors inline-flex items-center gap-2">
                  <FaHeart /> Add to Favorites
                </button>
                <button
                  onClick={() => setBookingOpen(true)}
                  disabled={Number(item.availableQuantity) < 1}
                  className="px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-8">
          <h2 className="text-xl font-semibold text-slate-900">Rental Terms & Conditions</h2>
          <p className="mt-3 text-slate-600 leading-7 whitespace-pre-line">{item.terms || "Please handle the equipment with care. Return on time and in the same condition. Late returns may incur additional charges."}</p>
          {(item.brand || item.model) && (
            <div className="mt-6 flex gap-6 text-sm">
              {item.brand && <p><span className="text-slate-500">Brand:</span> <span className="font-medium text-slate-800">{item.brand}</span></p>}
              {item.model && <p><span className="text-slate-500">Model:</span> <span className="font-medium text-slate-800">{item.model}</span></p>}
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {bookingOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 md:p-8 my-auto">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Book Equipment</h2>
                <p className="text-slate-500 text-sm mt-1">{item.name} — ${item.price}/{String(item.rentalType).toLowerCase()}</p>
              </div>
              <button onClick={() => setBookingOpen(false)} className="text-slate-400 hover:text-slate-700 text-2xl leading-none">&times;</button>
            </div>

            <form onSubmit={handleBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rental Start Date</label>
                <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Rental End Date</label>
                <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Required Quantity</label>
                <input type="number" min="1" max={item.availableQuantity} required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contact Number</label>
                <input type="text" required value={form.contactNumber} onChange={(e) => setForm({ ...form, contactNumber: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" placeholder="+880..." />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Delivery Address</label>
                <input type="text" required value={form.deliveryAddress} onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" placeholder="Delivery address" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">Additional Notes</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" placeholder="Any special instructions..." />
              </div>

              <div className="md:col-span-2 bg-slate-50 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-slate-600">
                  <p>Duration: <span className="font-medium text-slate-900">{days || 0} day(s)</span></p>
                  <p>Quantity: <span className="font-medium text-slate-900">{form.quantity || 1}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">Total Amount</p>
                  <p className="text-2xl font-bold text-teal-700">${total.toFixed(2)}</p>
                </div>
              </div>

              <div className="md:col-span-2 flex gap-3 justify-end">
                <button type="button" onClick={() => setBookingOpen(false)} className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={submitting} className="px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 disabled:opacity-60">
                  {submitting ? "Redirecting to Payment..." : "Confirm & Pay"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function EquipmentDetailsPage() {
  return (
    <PrivateRoute>
      <EquipmentDetailsContent />
    </PrivateRoute>
  );
}
