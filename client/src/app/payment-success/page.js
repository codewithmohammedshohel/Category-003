"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import PrivateRoute from "@/components/PrivateRoute";
import { FaCheckCircle } from "react-icons/fa";

function PaymentSuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const confirm = async () => {
      if (!sessionId) {
        setStatus("error");
        setMessage("Missing payment session.");
        return;
      }
      try {
        await api.post("/api/payments/confirm", { sessionId });
        setStatus("success");
      } catch (err) {
        setStatus("error");
        setMessage(err?.response?.data?.message || "Payment confirmation failed.");
      }
    };
    confirm();
  }, [sessionId]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-slate-50">
      <div className="max-w-lg w-full bg-white rounded-2xl border border-slate-200 p-8 text-center">
        {status === "loading" && (
          <>
            <span className="loading loading-spinner loading-lg text-teal-700"></span>
            <h1 className="text-2xl font-bold text-slate-900 mt-4">Confirming Payment...</h1>
            <p className="text-slate-500 mt-2">Please wait while we confirm your booking.</p>
          </>
        )}
        {status === "success" && (
          <>
            <FaCheckCircle className="text-emerald-500 text-5xl mx-auto" />
            <h1 className="text-2xl font-bold text-slate-900 mt-4">Payment Successful!</h1>
            <p className="text-slate-600 mt-2">Your booking has been confirmed and payment has been recorded.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/dashboard/customer" className="px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800">Go to My Rentals</Link>
              <Link href="/all-equipment" className="px-6 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50">Browse More</Link>
            </div>
          </>
        )}
        {status === "error" && (
          <>
            <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-2xl font-bold">!</div>
            <h1 className="text-2xl font-bold text-slate-900 mt-4">Payment Confirmation Issue</h1>
            <p className="text-slate-600 mt-2">{message}</p>
            <div className="mt-8">
              <Link href="/dashboard/customer" className="px-6 py-2.5 rounded-lg bg-teal-700 text-white font-semibold hover:bg-teal-800">Go to Dashboard</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PaymentSuccessContent() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><span className="loading loading-spinner loading-lg text-teal-700"></span></div>}>
      <PaymentSuccessInner />
    </Suspense>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PrivateRoute roles={["customer"]}>
      <PaymentSuccessContent />
    </PrivateRoute>
  );
}
