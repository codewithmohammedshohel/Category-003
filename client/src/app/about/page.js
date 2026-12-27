export const metadata = { title: "About Us | EquipRent" };

export default function AboutPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold">About EquipRent</h1>
          <p className="mt-2 text-slate-300 max-w-2xl">Connecting equipment owners and renters through a trusted, secure marketplace.</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="text-teal-700 font-semibold text-sm uppercase tracking-wider">Our Mission</span>
          <h2 className="text-3xl font-bold text-slate-900 mt-2">Making Equipment Accessible for Everyone</h2>
          <p className="mt-4 text-slate-600 leading-7">
            EquipRent was built to solve a simple problem: quality equipment is expensive to buy but often only needed for a short time. Our platform makes it easy for people and businesses to rent the tools they need, while helping owners earn from equipment that would otherwise sit idle.
          </p>
          <p className="mt-4 text-slate-600 leading-7">
            We focus on trust, transparency, and convenience. Every listing is reviewed by our admin team, payments are handled securely through Stripe, and both renters and owners get clear booking information.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-2xl font-bold text-teal-700">500+</p>
              <p className="text-sm text-slate-500 mt-1">Listings</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-2xl font-bold text-teal-700">1k+</p>
              <p className="text-sm text-slate-500 mt-1">Renters</p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
              <p className="text-2xl font-bold text-teal-700">24/7</p>
              <p className="text-sm text-slate-500 mt-1">Support</p>
            </div>
          </div>
        </div>
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=80&w=1200&auto=format&fit=crop" alt="Team working together" className="rounded-2xl shadow-lg w-full h-[420px] object-cover" />
        </div>
      </div>
    </div>
  );
}
