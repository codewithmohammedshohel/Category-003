import Link from "next/link";
import { FaTools, FaFacebookF, FaLinkedinIn, FaInstagram } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg bg-teal-600 text-white flex items-center justify-center">
                <FaTools size={18} />
              </div>
              <span className="text-xl font-bold text-white">
                Equip<span className="text-teal-400">Rent</span>
              </span>
            </div>
            <p className="text-sm leading-6 text-slate-400">
              A trusted marketplace connecting equipment owners and renters. Find the right tools for every job, safely and affordably.
            </p>
            <div className="flex gap-3 mt-5">
              <a href="https://facebook.com" aria-label="Facebook" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-teal-700 flex items-center justify-center transition-colors">
                <FaFacebookF size={14} />
              </a>
              <a href="https://x.com" aria-label="X" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-teal-700 flex items-center justify-center transition-colors">
                <FaXTwitter size={14} />
              </a>
              <a href="https://linkedin.com" aria-label="LinkedIn" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-teal-700 flex items-center justify-center transition-colors">
                <FaLinkedinIn size={14} />
              </a>
              <a href="https://instagram.com" aria-label="Instagram" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-teal-700 flex items-center justify-center transition-colors">
                <FaInstagram size={14} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-teal-400 transition-colors">Home</Link></li>
              <li><Link href="/all-equipment" className="hover:text-teal-400 transition-colors">All Equipment</Link></li>
              <li><Link href="/about" className="hover:text-teal-400 transition-colors">About Us</Link></li>
              <li><Link href="/how-it-works" className="hover:text-teal-400 transition-colors">How It Works</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="text-slate-400">Construction Equipment</span></li>
              <li><span className="text-slate-400">Photography Equipment</span></li>
              <li><span className="text-slate-400">Vehicles & Transport</span></li>
              <li><span className="text-slate-400">Event Equipment</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Dhaka, Bangladesh</li>
              <li>support@equiprent.com</li>
              <li>+880 1700-000000</li>
              <li className="pt-2 text-slate-500">Available Sat - Thu, 9AM - 6PM</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
          <p>© {new Date().getFullYear()} EquipRent. All rights reserved.</p>
          <p>Built for reliable equipment rentals.</p>
        </div>
      </div>
    </footer>
  );
}
