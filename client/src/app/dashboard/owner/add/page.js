"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import DashboardShell from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/dashboard/owner", label: "My Equipment" },
  { href: "/dashboard/owner/add", label: "Add Equipment" },
  { href: "/dashboard/owner/rentals", label: "My Equipment Rental" },
  { href: "/dashboard/owner/profile", label: "My Profile" },
];

const categories = ["Construction Equipment", "Photography Equipment", "Vehicles & Transportation", "Agriculture Equipment", "Electronics", "Event Equipment"];

function AddEquipment() {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    location: "",
    price: "",
    rentalType: "Daily",
    availableQuantity: "",
    condition: "Good",
    brand: "",
    model: "",
    image: "",
    terms: "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!key) {
      Swal.fire({ icon: "info", title: "Image upload not configured", text: "Add NEXT_PUBLIC_IMGBB_API_KEY or paste an image URL manually." });
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body: fd });
      const data = await res.json();
      if (data?.data?.display_url) {
        setForm((p) => ({ ...p, image: data.data.display_url }));
        Swal.fire({ icon: "success", title: "Image uploaded", timer: 1200, showConfirmButton: false });
      } else {
        throw new Error("Upload failed");
      }
    } catch (err) {
      Swal.fire({ icon: "error", title: "Image upload failed", text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) return Swal.fire({ icon: "error", title: "Please select a category" });
    if (!form.image) return Swal.fire({ icon: "error", title: "Please provide an equipment image" });
    setSaving(true);
    try {
      await api.post("/api/equipment", {
        ...form,
        price: Number(form.price),
        availableQuantity: Number(form.availableQuantity),
      });
      Swal.fire({ icon: "success", title: "Equipment added", text: "Your listing was submitted for admin approval." });
      setForm({ name: "", description: "", category: "", location: "", price: "", rentalType: "Daily", availableQuantity: "", condition: "Good", brand: "", model: "", image: "", terms: "" });
    } catch (err) {
      Swal.fire({ icon: "error", title: "Failed to add equipment", text: err?.response?.data?.message || err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell title="Owner Dashboard" links={links}>
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-xl font-semibold text-slate-900 mb-6">Add Equipment</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Equipment Name</label>
            <input name="name" required value={form.name} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select name="category" required value={form.category} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea name="description" required rows={4} value={form.description} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
            <input name="location" required value={form.location} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Rental Price (USD)</label>
            <input name="price" type="number" min="1" required value={form.price} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Rental Type</label>
            <select name="rentalType" value={form.rentalType} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white">
              <option>Daily</option>
              <option>Weekly</option>
              <option>Monthly</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Available Quantity</label>
            <input name="availableQuantity" type="number" min="0" required value={form.availableQuantity} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Equipment Condition</label>
            <input name="condition" required value={form.condition} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" placeholder="e.g. Excellent, Good" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Brand</label>
            <input name="brand" value={form.brand} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
            <input name="model" value={form.model} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Equipment Image (upload)</label>
            <input type="file" accept="image/*" onChange={handleImageUpload} className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-teal-50 file:text-teal-700 file:font-medium hover:file:bg-teal-100" />
            {uploading && <p className="text-xs text-teal-700 mt-1">Uploading...</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Or Image URL</label>
            <input name="image" value={form.image} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" placeholder="https://..." />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Rental Terms and Conditions</label>
            <textarea name="terms" rows={3} value={form.terms} onChange={handleChange} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" placeholder="Return conditions, late fees, usage rules..." />
          </div>

          <div className="md:col-span-2 bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
            <p><span className="font-medium text-slate-800">Owner:</span> {user?.name} ({user?.email})</p>
            <p className="mt-1"><span className="font-medium text-slate-800">Status:</span> Pending (will be reviewed by admin)</p>
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={saving || uploading} className="px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 disabled:opacity-60">
              {saving ? "Saving..." : "Add Equipment"}
            </button>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}

export default function AddEquipmentPage() {
  return (
    <PrivateRoute roles={["owner"]}>
      <AddEquipment />
    </PrivateRoute>
  );
}
