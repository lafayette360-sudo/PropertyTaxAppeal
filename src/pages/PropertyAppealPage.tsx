import { useState, useCallback } from "react";
import {
  autocompleteAddress,
  processPropertyAssessment,
  type AddressSuggestion,
  type AssessmentResult,
} from "../services/propertyService";
import { formatCurrency } from "../utils/calculations";
import { generateAppealReport } from "../services/pdfService";
import { Search, FileDown, DollarSign, Home, TrendingDown, Lock } from "lucide-react";

const REPORT_PRICE = 19;

export function PropertyAppealPage() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [selectedAddress, setSelectedAddress] =
    useState<AddressSuggestion | null>(null);
  const [assessmentInput, setAssessmentInput] = useState("");
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [paid, setPaid] = useState(false);
  const [paying, setPaying] = useState(false);

  const handleSearch = useCallback(async (value: string) => {
    setQuery(value);
    setSelectedAddress(null);
    setResult(null);
    setError("");
    if (value.length >= 2) {
      try {
        const results = await autocompleteAddress(value);
        setSuggestions(results);
      } catch {
        setSuggestions([]);
      }
    } else {
      setSuggestions([]);
    }
  }, []);

  const selectAddress = (addr: AddressSuggestion) => {
    setSelectedAddress(addr);
    setQuery(addr.fullAddress);
    setSuggestions([]);
  };

  const handlePurchase = async () => {
    if (!result) return;
    setPaying(true);
    try {
      // For now simulate a successful purchase — wire to real Stripe when ready
      // Replace this block with: const url = await createCheckoutSession(result.subjectProperty.parcelId);
      //                           window.location.href = url;
      await new Promise((r) => setTimeout(r, 800));
      setPaid(true);
      generateAppealReport(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedAddress) {
      setError("Please select an address from the suggestions.");
      return;
    }
    const assessment = parseFloat(assessmentInput.replace(/[^0-9.]/g, ""));
    if (!assessment || assessment <= 0) {
      setError("Please enter a valid current assessed value.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await processPropertyAssessment(selectedAddress, assessment);
      setResult(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Property Tax Appeal Engine
        </h1>
        <p className="text-slate-500 mt-2">
          Discover hidden over-assessments and download your evidence report.
        </p>
      </div>

      {/* ── Input Card ──────────────────────────────────────────────────── */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-6 overflow-visible">
        <div className="space-y-4">
          {/* Address lookup */}
          <div className="relative z-20">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Property Address
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Start typing an address…"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            {suggestions.length > 0 && (
              <ul className="absolute z-10 w-full bg-white border border-slate-200 rounded-lg mt-1 shadow-lg max-h-48 overflow-y-auto">
                {suggestions.map((s) => (
                  <li
                    key={s.parcelId}
                    onClick={() => selectAddress(s)}
                    className="px-4 py-2.5 hover:bg-blue-50 cursor-pointer text-sm"
                  >
                    {s.fullAddress}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Assessed value */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Current Assessed Value ($)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={assessmentInput}
                onChange={(e) => setAssessmentInput(e.target.value)}
                placeholder="e.g. 285000"
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors"
          >
            {loading ? "Analyzing…" : "Analyze My Assessment"}
          </button>
        </div>
      </div>

      {/* ── Results ─────────────────────────────────────────────────────── */}
      {result && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <SummaryCard
              icon={<Home className="h-5 w-5 text-blue-600" />}
              label="Avg. Comparable Value"
              value={formatCurrency(result.averageCompValue)}
            />
            <SummaryCard
              icon={<TrendingDown className="h-5 w-5 text-orange-600" />}
              label="Over-Assessment Gap"
              value={formatCurrency(result.overAssessmentGap)}
              highlight={result.overAssessmentGap > 0}
            />
            <SummaryCard
              icon={<DollarSign className="h-5 w-5 text-green-600" />}
              label="Est. Annual Savings"
              value={formatCurrency(result.estimatedAnnualSavings)}
              highlight={result.estimatedAnnualSavings > 0}
            />
          </div>

          {/* Comparable evidence table */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
            <div className="px-6 py-4 bg-slate-800 text-white font-semibold">
              Exhibit A — Comparable Sales Evidence
            </div>
            <table className="w-full text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-6 py-3 text-left">Address</th>
                  <th className="px-6 py-3 text-right">Sale Price</th>
                  <th className="px-6 py-3 text-right">Sale Date</th>
                  <th className="px-6 py-3 text-right">Sq Ft</th>
                </tr>
              </thead>
              <tbody>
                {result.comparables.map((c, i) => (
                  <tr
                    key={i}
                    className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}
                  >
                    <td className="px-6 py-3">{c.address}</td>
                    <td className="px-6 py-3 text-right">
                      {formatCurrency(c.salePrice)}
                    </td>
                    <td className="px-6 py-3 text-right">{c.saleDate}</td>
                    <td className="px-6 py-3 text-right">
                      {c.sqft.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Paywall / Download */}
          {paid ? (
            <button
              onClick={() => generateAppealReport(result)}
              className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <FileDown className="h-5 w-5" />
              Download Appeal Evidence Report (PDF)
            </button>
          ) : (
            <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-5">
              <div className="flex items-center gap-3 mb-3">
                <Lock className="h-5 w-5 text-blue-600 flex-shrink-0" />
                <p className="font-semibold text-slate-800">
                  Unlock Your Filing-Ready PDF — ${REPORT_PRICE}
                </p>
              </div>
              <p className="text-sm text-slate-500 mb-4">
                Your savings analysis above is free. Pay once to download the
                complete formal appeal packet with your Exhibit A evidence table,
                parcel details, and step-by-step filing instructions.
              </p>
              <button
                onClick={handlePurchase}
                disabled={paying}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                {paying ? (
                  "Processing…"
                ) : (
                  <>
                    <FileDown className="h-5 w-5" />
                    Get the Report — ${REPORT_PRICE}
                  </>
                )}
              </button>
              <p className="text-center text-slate-400 text-xs mt-2">
                Secure checkout via Stripe · Instant PDF delivery
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl shadow-md p-5">
      <div className="flex items-center gap-2 mb-1">{icon}
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p
        className={`text-2xl font-bold ${highlight ? "text-green-700" : "text-slate-800"}`}
      >
        {value}
      </p>
    </div>
  );
}
