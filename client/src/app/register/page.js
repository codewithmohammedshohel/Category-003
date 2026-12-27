"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { FcGoogle } from "react-icons/fc";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { register, googleLogin } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", photo: "", password: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validatePassword = (password) => {
    if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
    if (password.length < 6) return "Password must be at least 6 characters long.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const passError = validatePassword(form.password);
    if (passError) {
      Swal.fire({ icon: "error", title: "Invalid password", text: passError });
      return;
    }
    setLoading(true);
    try {
      await register(form);
      Swal.fire({ icon: "success", title: "Registration successful", timer: 1500, showConfirmButton: false });
      router.push("/");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Registration failed", text: err?.response?.data?.message || err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await googleLogin();
      Swal.fire({ icon: "success", title: "Logged in with Google", timer: 1500, showConfirmButton: false });
      router.push("/");
    } catch (err) {
      Swal.fire({ icon: "error", title: "Google login failed", text: err?.response?.data?.message || err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-2xl font-bold text-slate-900 text-center">Create an Account</h1>
        <p className="text-slate-500 text-center mt-2 text-sm">Join EquipRent to rent or list equipment.</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
            <input name="name" type="text" required value={form.name} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              placeholder="Your name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input name="email" type="email" required value={form.email} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Photo URL</label>
            <input name="photo" type="url" value={form.photo} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              placeholder="https://..." />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input name="password" type="password" required value={form.password} onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
              placeholder="Min 6 chars, upper & lower case" />
            <p className="mt-1 text-xs text-slate-500">Must include an uppercase letter, a lowercase letter, and be at least 6 characters.</p>
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800 transition-colors disabled:opacity-60">
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px bg-slate-200 flex-1" />
          <span className="text-xs text-slate-400 uppercase">or</span>
          <div className="h-px bg-slate-200 flex-1" />
        </div>

        <button onClick={handleGoogle} disabled={loading}
          className="w-full py-2.5 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-60">
          <FcGoogle size={20} /> Continue with Google
        </button>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="text-teal-700 font-semibold hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}
