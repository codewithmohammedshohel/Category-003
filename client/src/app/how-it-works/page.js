export const metadata = { title: "How It Works | EquipRent" };

const renterSteps = [
  { title: "Create an Account", desc: "Register as a customer using your email or Google account." },
  { title: "Browse Equipment", desc: "Search and filter equipment by category, location, price, and availability." },
  { title: "Book & Pay", desc: "Select your dates, confirm details, and pay securely via Stripe." },
  { title: "Use & Return", desc: "Get the equipment, complete your work, and return it on time." },
];

const ownerSteps = [
  { title: "Register as an Owner", desc: "Create an account and ask an admin to set your role to Owner (or register and list when enabled)." },
  { title: "List Your Equipment", desc: "Add equipment details, photos, pricing, and rental terms." },
  { title: "Get Approved", desc: "Admin reviews your listing to keep the marketplace safe and reliable." },
  { title: "Earn from Rentals", desc: "Receive bookings and track your rentals and earnings from your dashboard." },
];

function StepList({ title, steps }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">{title}</h2>
      <div className="space-y-6">
        {steps.map((s, i) => (
          <div key={s.title} className="flex gap-4">
            <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center font-bold shrink-0">{i + 1}</div>
            <div>
              <h3 className="font-semibold text-slate-900">{s.title}</h3>
              <p className="text-slate-600 text-sm mt-1 leading-6">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-slate-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-bold">How It Works</h1>
          <p className="mt-2 text-slate-300 max-w-2xl">A simple process for renters and owners.</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 gap-8">
        <StepList title="For Renters" steps={renterSteps} />
        <StepList title="For Owners" steps={ownerSteps} />
      </div>
    </div>
  );
}
