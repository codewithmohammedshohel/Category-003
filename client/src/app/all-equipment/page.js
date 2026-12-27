"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";
import EquipmentCard from "@/components/EquipmentCard";

const categories = ["", "Construction Equipment", "Photography Equipment", "Vehicles & Transportation", "Agriculture Equipment", "Electronics", "Event Equipment"];
const rentalTypes = ["", "Daily", "Weekly", "Monthly"];

export default function AllEquipmentPage() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [rentalType, setRentalType] = useState("");
  const [availability, setAvailability] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const limit = 9;

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params = { page, limit, sort };
      if (search) params.search = search;
      if (category) params.category = category;
      if (rentalType) params.rentalType = rentalType;
      if (availability) params.availability = availability;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      const res = await api.get("/api/equipment", { params });
      setItems(res.data.items || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sort, category, rentalType, availability]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchItems();
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setRentalType("");
    setAvailability("");
    setMinPrice("");
    setMaxPrice("");
    setSort("recent");
    setPage(1);
    setTimeout(() => fetchItems(), 0);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold">All Equipment</h1>
          <p className="mt-2 text-slate-300">Browse and find the right equipment for your next project.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-8">
          <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Search</label>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or location"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white">
                <option value="">All Categories</option>
                {categories.filter(Boolean).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Rental Type</label>
              <select value={rentalType} onChange={(e) => { setRentalType(e.target.value); setPage(1); }} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white">
                <option value="">All Types</option>
                {rentalTypes.filter(Boolean).map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Min Price</label>
              <input type="number" min="0" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} placeholder="0"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Max Price</label>
              <input type="number" min="0" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} placeholder="Any"
                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Availability</label>
              <select value={availability} onChange={(e) => { setAvailability(e.target.value); setPage(1); }} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white">
                <option value="">All</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sort By</label>
              <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white">
                <option value="recent">Recently Added</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
            <div className="md:col-span-4 flex flex-wrap gap-3">
              <button type="submit" className="px-5 py-2.5 rounded-lg bg-teal-700 text-white font-medium hover:bg-teal-800 transition-colors">Search</button>
              <button type="button" onClick={resetFilters} className="px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors">Reset</button>
              <p className="ml-auto text-sm text-slate-500 self-center">{total} item{total !== 1 ? "s" : ""} found</p>
            </div>
          </form>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><span className="loading loading-spinner loading-lg text-teal-700"></span></div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">No equipment found</h3>
            <p className="text-slate-500 mt-2">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => <EquipmentCard key={item._id} item={item} />)}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-50 hover:bg-slate-50">Previous</button>
            <span className="text-sm text-slate-600 px-2">Page {page} of {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-4 py-2 rounded-lg border border-slate-300 text-sm disabled:opacity-50 hover:bg-slate-50">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
