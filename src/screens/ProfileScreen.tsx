import { ArrowLeft, User } from "lucide-react";
import { PATIENT_PROFILE } from "../data/medicalRepository";

interface ProfileScreenProps {
  onBack: () => void;
}

export function ProfileScreen({ onBack }: ProfileScreenProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Patient Profile
        </h1>
      </div>

      {/* Patient Avatar & Identity */}
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#E0F2FE] text-[#0284C7]">
          <User className="h-12 w-12" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#0F172A]">
            {PATIENT_PROFILE.name}
          </h2>
          <p className="text-sm text-slate-500">{PATIENT_PROFILE.email}</p>
        </div>
      </div>

      {/* Medical Information Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-[#0F172A]">
          Medical Information
        </h2>

        <dl className="divide-y divide-slate-100 border-t border-slate-100">
          <div className="flex items-center justify-between gap-4 py-3.5 text-sm">
            <dt className="text-slate-500">Blood Group</dt>
            <dd className="font-semibold text-[#0F172A]">
              {PATIENT_PROFILE.bloodGroup}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5 text-sm">
            <dt className="text-slate-500">Allergies</dt>
            <dd className="font-semibold text-[#0F172A]">
              {PATIENT_PROFILE.allergies}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3.5 text-sm">
            <dt className="text-slate-500">Emergency Contact</dt>
            <dd className="font-semibold text-[#0F172A] tabular-nums">
              {PATIENT_PROFILE.emergencyContact}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
