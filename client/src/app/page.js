"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaHardHat, FaCamera, FaTruck, FaTractor, FaPlug, FaCalendarAlt, FaShieldAlt, FaTags, FaClock, FaHandshake, FaStar, FaQuoteLeft, FaArrowRight } from "react-icons/fa";
import api from "@/lib/api";
import EquipmentCard from "@/components/EquipmentCard";

function PopularRecently() {
  const [popular, setPopular] = useState([]);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/api/equipment/popular").catch(() => ({ data: [] })),
      api.get("/api/equipment/recent").catch(() => ({ data: [] })),
    ]).then(([p, r]) => {
      setPopular(p.data || []);
      setRecent(r.data || []);
    });
  }, []);

  if (popular.length === 0 && recent.length === 0) return null;

  return (
    <section className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
          <h2 className="section-title">Popular Equipment & Recently Added</h2>
          <p className="section-subtitle">Top-rated by renters, plus the latest approved listings.</p>
        </motion.div>
        {popular.length > 0 && (
          <>
            <h3 className="text-2xl font-bold text-slate-900 mb-6 text-center">Popular Equipment</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {popular.map((item, i) => (
                <motion.div key={item._id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06 }}>
                  <EquipmentCard item={item} />
                </motion.div>
              ))}
            </div>
          </>
        )}
        {recent.length > 0 && (
          <>
            <h3 className="text-2xl font-bold text-slate-900 mb-6 mt-14 text-center">Recently Added</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recent.map((item, i) => (
                <motion.div key={item._id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06 }}>
                  <EquipmentCard item={item} />
                </motion.div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

const categories = [
  { name: "Construction Equipment", icon: FaHardHat, color: "bg-amber-50 text-amber-700", desc: "Excavators, mixers, scaffolding and more." },
  { name: "Photography Equipment", icon: FaCamera, color: "bg-sky-50 text-sky-700", desc: "Cameras, lenses, lighting and studio gear." },
  { name: "Vehicles & Transportation", icon: FaTruck, color: "bg-emerald-50 text-emerald-700", desc: "Trucks, vans and transport solutions." },
  { name: "Agriculture Equipment", icon: FaTractor, color: "bg-lime-50 text-lime-700", desc: "Tractors, harvesters and farm tools." },
  { name: "Electronics", icon: FaPlug, color: "bg-violet-50 text-violet-700", desc: "Generators, power tools and devices." },
  { name: "Event Equipment", icon: FaCalendarAlt, color: "bg-rose-50 text-rose-700", desc: "Sound systems, tents, stages and decor." },
];

const reviews = [
  { name: "Rahim Uddin", role: "Contractor", rating: 5, comment: "Found a concrete mixer within minutes and the booking process was smooth. The owner was verified and the equipment was exactly as listed.", avatar: "https://i.pravatar.cc/100?img=12" },
  { name: "Nusrat Jahan", role: "Photographer", rating: 5, comment: "EquipRent saved my event shoot. I rented a camera kit for the weekend at a fair price. Payment was secure and hassle-free.", avatar: "https://i.pravatar.cc/100?img=32" },
  { name: "Tanvir Ahmed", role: "Event Organizer", rating: 4, comment: "Great platform for event gear. The categories make it easy to find what I need, and the rental terms are clear before booking.", avatar: "https://i.pravatar.cc/100?img=53" },
  { name: "Sadia Karim", role: "Farm Owner", rating: 5, comment: "I rented agricultural equipment during harvest season. Affordable rates and reliable owners. Highly recommended for seasonal needs.", avatar: "https://i.pravatar.cc/100?img=47" },
];

const steps = [
  { step: "01", title: "Browse Equipment", desc: "Explore verified listings across categories and find the right equipment for your job." },
  { step: "02", title: "Book & Pay Securely", desc: "Choose your dates, confirm availability, and complete payment through Stripe." },
  { step: "03", title: "Get the Job Done", desc: "Pick up or receive the equipment and return it when you're finished. Simple and transparent." },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/equipment/featured")
      .then((res) => setFeatured(res.data || []))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Banner */}
      <section className="relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1920&auto=format&fit=crop"
            alt="Construction equipment"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-900/70 to-slate-900/30" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <motion.div initial="hidden" animate="show" variants={fadeUp} className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 rounded-full bg-teal-600/20 text-teal-300 text-sm font-medium border border-teal-500/30 mb-6">
              Trusted Equipment Rental Marketplace
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight">
              Rent the Right Equipment, <span className="text-teal-400">Right When You Need It.</span>
            </h1>
            <p className="mt-6 text-lg text-slate-300 leading-7 max-w-xl">
              EquipRent connects you with verified owners offering quality equipment for construction, photography, events, farming and more. Book securely and get to work.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/all-equipment" className="px-6 py-3 rounded-lg bg-teal-600 text-white font-semibold hover:bg-teal-700 transition-colors inline-flex items-center gap-2">
                Browse Equipment <FaArrowRight />
              </Link>
              <Link href="/register" className="px-6 py-3 rounded-lg bg-white/10 text-white font-semibold hover:bg-white/20 transition-colors border border-white/20">
                List Your Equipment
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-8 text-sm text-slate-300">
              <div><span className="text-2xl font-bold text-white block">500+</span>Equipment Listed</div>
              <div><span className="text-2xl font-bold text-white block">1k+</span>Happy Renters</div>
              <div><span className="text-2xl font-bold text-white block">100%</span>Secure Payments</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Equipment */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <span className="text-teal-700 font-semibold text-sm uppercase tracking-wider">Featured Equipment</span>
            <h2 className="section-title mt-2">Ready to Rent, Ready to Work</h2>
            <p className="section-subtitle">Explore our latest approved equipment from trusted owners across the country.</p>
          </motion.div>

          {loading ? (
            <div className="flex justify-center py-16">
              <span className="loading loading-spinner loading-lg text-teal-700"></span>
            </div>
          ) : featured.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <p className="text-slate-600">No equipment available yet. Check back soon!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((item, i) => (
                <motion.div key={item._id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.08 }}>
                  <EquipmentCard item={item} />
                </motion.div>
              ))}
            </div>
          )}

          <div className="text-center mt-10">
            <Link href="/all-equipment" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-teal-700 text-teal-700 font-semibold hover:bg-teal-700 hover:text-white transition-colors">
              View All Equipment <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <span className="text-teal-700 font-semibold text-sm uppercase tracking-wider">Categories</span>
            <h2 className="section-title mt-2">Find Equipment by Category</h2>
            <p className="section-subtitle">From heavy machinery to event gear, we have the equipment you need for every project.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <motion.div key={cat.name} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="group p-6 rounded-2xl border border-slate-200 bg-white hover:border-teal-200 hover:shadow-md transition-all">
                  <div className={`w-14 h-14 rounded-xl ${cat.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{cat.name}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-6">{cat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-teal-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp}>
              <span className="text-teal-200 font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
              <h2 className="text-3xl md:text-4xl font-bold mt-2 text-white">A Smarter Way to Rent Equipment</h2>
              <p className="mt-4 text-teal-100 leading-7">
                We make equipment rental simple, transparent, and secure. Whether you&apos;re a contractor, creator, or event planner, EquipRent helps you get the tools you need without the hassle.
              </p>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { icon: FaTags, title: "Affordable Prices", desc: "Competitive daily, weekly and monthly rates." },
                  { icon: FaShieldAlt, title: "Verified Owners", desc: "Listings reviewed for trust and quality." },
                  { icon: FaClock, title: "Flexible Rentals", desc: "Rent for the exact period you need." },
                  { icon: FaHandshake, title: "Secure Payments", desc: "Safe checkout powered by Stripe." },
                ].map((f) => {
                  const Icon = f.icon;
                  return (
                    <div key={f.title} className="flex gap-3">
                      <div className="w-10 h-10 rounded-lg bg-teal-700 flex items-center justify-center shrink-0">
                        <Icon className="text-teal-200" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white">{f.title}</h4>
                        <p className="text-sm text-teal-100 mt-1">{f.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
            <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=1200&auto=format&fit=crop"
                alt="Equipment at work"
                className="rounded-2xl shadow-2xl w-full h-[420px] object-cover"
              />
              <div className="absolute -bottom-6 -left-6 bg-white text-slate-900 p-5 rounded-xl shadow-lg hidden md:block">
                <p className="text-3xl font-bold text-teal-700">4.9/5</p>
                <p className="text-sm text-slate-600">Average customer rating</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works (extra section) */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <span className="text-teal-700 font-semibold text-sm uppercase tracking-wider">How It Works</span>
            <h2 className="section-title mt-2">Rent in 3 Simple Steps</h2>
            <p className="section-subtitle">Getting the equipment you need has never been easier.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <motion.div key={s.step} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}
                className="relative bg-white rounded-2xl p-8 border border-slate-200 text-center">
                <div className="w-14 h-14 rounded-full bg-teal-700 text-white text-lg font-bold flex items-center justify-center mx-auto mb-5">
                  {s.step}
                </div>
                <h3 className="text-xl font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-3 text-slate-600 leading-6">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <span className="text-teal-700 font-semibold text-sm uppercase tracking-wider">Customer Reviews</span>
            <h2 className="section-title mt-2">Trusted by Renters Everywhere</h2>
            <p className="section-subtitle">See what our customers say about renting equipment on EquipRent.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reviews.map((r, i) => (
              <motion.div key={r.name} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.08 }}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col">
                <FaQuoteLeft className="text-teal-200 text-2xl mb-3" />
                <p className="text-slate-600 text-sm leading-6 flex-1">{r.comment}</p>
                <div className="flex items-center gap-1 mt-4 text-amber-400">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <FaStar key={idx} className={idx < r.rating ? "text-amber-400" : "text-slate-300"} />
                  ))}
                </div>
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.avatar} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{r.name}</p>
                    <p className="text-xs text-slate-500">{r.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Extra section */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={fadeUp} className="bg-gradient-to-r from-teal-700 to-teal-600 rounded-3xl px-8 py-12 md:px-14 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-white">Have Equipment Sitting Idle?</h2>
              <p className="mt-3 text-teal-50 max-w-xl leading-7">
                Turn your equipment into income. List it on EquipRent and connect with renters who need it. Free to list, secure to get paid.
              </p>
            </div>
            <Link href="/register" className="shrink-0 px-8 py-3.5 rounded-lg bg-white text-teal-800 font-semibold hover:bg-teal-50 transition-colors">
              Become an Owner
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
