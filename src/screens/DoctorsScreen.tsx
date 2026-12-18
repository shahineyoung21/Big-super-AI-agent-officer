import { ArrowLeft, Star } from "lucide-react";
import { useState } from "react";
import { DoctorAvatar } from "../components/DoctorAvatar";
import type { Doctor } from "../types/medical";

interface DoctorsScreenProps {
  doctors: Doctor[];
  onBack: () => void;
  onBook: (doctorId: string) => void;
}

const SPECIALTIES = [
  "All",
  "Cardiologist",
  "Neurologist",
  "Dermatologist",
  "Pediatrician",
  "General Practitioner",
];

export function DoctorsScreen({
  doctors,
  onBack,
  onBook,
}: DoctorsScreenProps) {
  const [selectedSpecialty, setSelectedSpecialty] = useState("All");

  const filteredDoctors =
    selectedSpecialty === "All"
      ? doctors
      : doctors.filter((doc) => doc.specialty === selectedSpecialty);

  return (
    <div className="space-y-6">
      {/* Screen Header */}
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
          Find Doctors
        </h1>
      </div>

      {/* Specialty Filter Controls */}
      <div
        role="tablist"
        aria-label="Filter doctors by specialty"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {SPECIALTIES.map((specialty) => {
          const active = selectedSpecialty === specialty;
          return (
            <button
              key={specialty}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedSpecialty(specialty)}
              className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                active
                  ? "bg-[#0284C7] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {specialty}
            </button>
          );
        })}
      </div>

      {/* Doctor List */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredDoctors.map((doctor) => (
          <div
            key={doctor.id}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <DoctorAvatar
                src={doctor.imageUrl}
                name={doctor.name}
                className="h-20 w-20 rounded-xl"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <h2 className="truncate text-base font-bold text-[#0F172A]">
                  {doctor.name}
                </h2>
                <p className="text-sm font-medium text-[#0284C7]">
                  {doctor.specialty}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                  <span className="truncate">{doctor.hospital}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums whitespace-nowrap">
                    {doctor.experienceYears} yrs exp.
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pt-0.5 text-xs font-medium text-slate-700 tabular-nums">
                  <Star
                    className="h-4 w-4 fill-amber-400 text-amber-400 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {doctor.rating.toFixed(1)} ({doctor.reviewsCount} reviews)
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBook(doctor.id)}
              className="min-h-[44px] shrink-0 whitespace-nowrap rounded-xl bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              Book
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
