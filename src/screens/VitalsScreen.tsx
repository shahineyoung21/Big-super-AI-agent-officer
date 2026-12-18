import { ArrowLeft, Plus, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { VitalLog } from "../types/medical";

interface VitalsScreenProps {
  vitals: VitalLog[];
  onBack: () => void;
  onAddVital: (title: string, value: string, unit: string, status: string) => void;
}

export function VitalsScreen({
  vitals,
  onBack,
  onAddVital,
}: VitalsScreenProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !value.trim()) return;
    onAddVital(title.trim(), value.trim(), unit.trim() || "units", "Normal");
    setShowDialog(false);
    setTitle("");
    setValue("");
    setUnit("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Home"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
              Health Vitals
            </h1>
            <p className="text-sm text-slate-500">Your Recent Measurements</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowDialog(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Vital</span>
        </button>
      </div>

      {/* Vitals Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {vitals.map((vital) => (
          <div
            key={vital.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-500">
                {vital.title}
              </p>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0F172A] tabular-nums">
                {vital.value}
              </p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#0D9488]">{vital.unit}</span>
                <span className="font-bold text-[#0284C7]">{vital.status}</span>
              </div>
              <p className="text-[11px] text-slate-400">{vital.date}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Log Vital Modal */}
      {showDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="log-vital-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <h2
                id="log-vital-title"
                className="text-lg font-bold text-[#0F172A]"
              >
                Log Health Vital
              </h2>
              <button
                type="button"
                onClick={() => setShowDialog(false)}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="vital-title"
                  className="block text-sm font-medium text-slate-700"
                >
                  Vital Name (e.g. Heart Rate)
                </label>
                <input
                  id="vital-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Heart Rate"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="vital-value"
                  className="block text-sm font-medium text-slate-700"
                >
                  Value (e.g. 75)
                </label>
                <input
                  id="vital-value"
                  type="text"
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="75"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="vital-unit"
                  className="block text-sm font-medium text-slate-700"
                >
                  Unit (e.g. bpm)
                </label>
                <input
                  id="vital-unit"
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  placeholder="bpm"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDialog(false)}
                  className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-xl bg-[#0284C7] px-5 py-2 text-sm font-semibold text-white hover:bg-[#0369A1]"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
