import { useNavigate } from "react-router-dom";
import { CheckCircle, FileText, TrendingDown, DollarSign, Shield, Clock } from "lucide-react";

const PRICE = 19;

const FEATURES = [
  "Instant comparable sales analysis (Exhibit A)",
  "Over-assessment gap calculation",
  "Estimated annual tax savings",
  "Formal appeal packet PDF — ready to file",
  "Pre-filled property descriptors & Parcel ID",
  "Step-by-step filing instructions included",
];

const HOW_IT_WORKS = [
  { icon: <TrendingDown className="h-6 w-6 text-blue-500" />, title: "Enter your address & assessment", body: "We instantly find comparable sales within ±15% of your home's size in the same zip code." },
  { icon: <FileText className="h-6 w-6 text-blue-500" />, title: "See your savings potential", body: "Our calculator shows your over-assessment gap and estimated annual tax savings before you pay a cent." },
  { icon: <DollarSign className="h-6 w-6 text-green-500" />, title: "Download your evidence report", body: "Get a court-ready PDF with your comp table, savings summary, and filing instructions." },
];

export function PropertySalesPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white">

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="bg-slate-900 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <span className="inline-block bg-blue-600 text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full mb-6">
            Property Tax Appeal Engine
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-6">
            Is Your County Overcharging You<br className="hidden md:block" /> on Property Taxes?
          </h1>
          <p className="text-slate-300 text-lg mb-8 max-w-xl mx-auto">
            Most homeowners overpay by <strong className="text-white">$500–$3,000/year</strong> because assessors use
            outdated or cherry-picked data. We find the hidden evidence that flips the case in your favor.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate("/property-appeal")}
              className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-lg transition-colors shadow-lg"
            >
              Check My Assessment Free →
            </button>
            <span className="flex items-center justify-center text-slate-400 text-sm">
              No account required
            </span>
          </div>
        </div>
      </section>

      {/* ── Social proof strip ───────────────────────────────────────────────── */}
      <section className="bg-blue-50 py-6 px-4 border-y border-blue-100">
        <div className="max-w-4xl mx-auto flex flex-wrap justify-center gap-8 text-center">
          {[
            ["$1,240", "avg annual savings found"],
            ["3 comps", "pulled per report"],
            ["< 60 sec", "to see your results"],
          ].map(([stat, label]) => (
            <div key={stat}>
              <p className="text-2xl font-extrabold text-blue-700">{stat}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800 text-center mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={i} className="text-center p-6 rounded-2xl border border-slate-100 shadow-sm">
                <div className="flex justify-center mb-4">{step.icon}</div>
                <h3 className="font-bold text-slate-800 mb-2">{step.title}</h3>
                <p className="text-slate-500 text-sm">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing card ─────────────────────────────────────────────────────── */}
      <section className="bg-slate-50 py-20 px-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-800 text-white px-8 py-6 text-center">
            <p className="text-slate-400 text-sm uppercase tracking-wider mb-1">One-Time Report</p>
            <p className="text-5xl font-extrabold">${PRICE}</p>
            <p className="text-slate-400 text-sm mt-1">per property appeal packet</p>
          </div>
          <div className="px-8 py-6">
            <ul className="space-y-3 mb-8">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              onClick={() => navigate("/property-appeal")}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors text-lg"
            >
              Start Free Analysis →
            </button>
            <p className="text-center text-slate-400 text-xs mt-4">
              See your savings estimate first — pay only to download the report.
            </p>
          </div>
        </div>
      </section>

      {/* ── Trust section ────────────────────────────────────────────────────── */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto grid md:grid-cols-3 gap-8 text-center">
          <div>
            <Shield className="h-8 w-8 text-blue-500 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-800 mb-1">Secure Checkout</h4>
            <p className="text-slate-500 text-sm">Powered by Stripe — your card details never touch our servers.</p>
          </div>
          <div>
            <Clock className="h-8 w-8 text-blue-500 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-800 mb-1">Instant Delivery</h4>
            <p className="text-slate-500 text-sm">Your PDF downloads immediately after payment.</p>
          </div>
          <div>
            <FileText className="h-8 w-8 text-blue-500 mx-auto mb-3" />
            <h4 className="font-semibold text-slate-800 mb-1">Filing-Ready Format</h4>
            <p className="text-slate-500 text-sm">Formatted to meet county assessor submission standards.</p>
          </div>
        </div>
      </section>

    </div>
  );
}
