"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { FaMapMarkerAlt, FaTag } from "react-icons/fa";

export default function EquipmentCard({ item }) {
  const { user } = useAuth();
  const router = useRouter();

  const handleView = () => {
    if (!user) {
      router.push("/login");
    } else {
      router.push(`/equipment/${item._id}`);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col h-full">
      <div className="relative h-52 bg-slate-100 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image || "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop"}
          alt={item.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
        <span className="absolute top-3 left-3 bg-white/95 text-teal-800 text-xs font-semibold px-3 py-1 rounded-full shadow">
          {item.category}
        </span>
        <span className={`absolute top-3 right-3 text-xs font-semibold px-3 py-1 rounded-full shadow ${Number(item.availableQuantity) > 0 ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
          {Number(item.availableQuantity) > 0 ? "Available" : "Unavailable"}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="text-lg font-semibold text-slate-900 line-clamp-1">{item.name}</h3>
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-500">
          <FaMapMarkerAlt className="text-teal-600 shrink-0" />
          <span className="line-clamp-1">{item.location}</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-bold text-teal-700">
              ${item.price}
              <span className="text-sm font-medium text-slate-500"> / {String(item.rentalType || "day").toLowerCase()}</span>
            </p>
          </div>
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <FaTag className="text-slate-400" />
            Qty: {item.availableQuantity}
          </div>
        </div>
        <button
          onClick={handleView}
          className="mt-5 w-full py-2.5 rounded-lg bg-teal-700 text-white font-medium hover:bg-teal-800 transition-colors"
        >
          View Details
        </button>
      </div>
    </div>
  );
}
