import { ArrowLeft, Pill, Plus, X } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { Medication } from "../types/medical";

interface MedicationsScreenProps {
  medications: Medication[];
  onBack: () => void;
  onAddMedication: (
    name: string,
    dosage: string,
    frequency: string,
    timeOfDay: string
  ) => void;
  onToggleMedication: (id: string) => void;
}

export function MedicationsScreen({
  medications,
  onBack,
  onAddMedication,
  onToggleMedication,
}: MedicationsScreenProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [timeOfDay, setTimeOfDay] = useState("Morning");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim()) return;
    onAddMedication(
      name.trim(),
      dosage.trim(),
      "Daily",
      timeOfDay.trim() || "Morning"
    );
    setShowDialog(false);
    setName("");
    setDosage("");
    setTimeOfDay("Morning");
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
              Medications & Prescriptions
            </h1>
            <p className="text-sm text-slate-500">Active Prescriptions</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowDialog(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Medication</span>
        </button>
      </div>

      {/* Medications List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {medications.map((med) => (
          <div
            key={med.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#0284C7]">
                <Pill className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="truncate text-base font-bold text-[#0F172A]">
                  {med.name}
                </h2>
                <p className="text-sm text-slate-600">Dosage: {med.dosage}</p>
                <p className="text-xs font-medium text-[#0D9488]">
                  Timing: {med.timeOfDay} ({med.frequency})
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={med.active}
              aria-label={`Toggle ${med.name} active status`}
              onClick={() => onToggleMedication(med.id)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                med.active ? "bg-[#0284C7]" : "bg-slate-300"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  med.active ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Add Medication Modal */}
      {showDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-medication-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <h2
                id="add-medication-title"
                className="text-lg font-bold text-[#0F172A]"
              >
                Add Medication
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
                  htmlFor="med-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  Medication Name
                </label>
                <input
                  id="med-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Vitamin C"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="med-dosage"
                  className="block text-sm font-medium text-slate-700"
                >
                  Dosage (e.g. 500mg)
                </label>
                <input
                  id="med-dosage"
                  type="text"
                  required
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="500 mg"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="med-timing"
                  className="block text-sm font-medium text-slate-700"
                >
                  Time of Day (e.g. Morning)
                </label>
                <input
                  id="med-timing"
                  type="text"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  placeholder="Morning"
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
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
