import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { DoctorAvatar } from "../components/DoctorAvatar";
import type { ConsultationType, Doctor } from "../types/medical";

interface BookAppointmentScreenProps {
  doctorId: string;
  doctors: Doctor[];
  onBack: () => void;
  onConfirm: (
    doctorId: string,
    doctorName: string,
    specialty: string,
    date: string,
    time: string,
    type: ConsultationType
  ) => void;
}

const DATES = [
  "Dec 20, 2026",
  "Dec 21, 2026",
  "Dec 22, 2026",
  "Dec 23, 2026",
];

const TIMES = ["09:00 AM", "10:30 AM", "01:00 PM", "03:30 PM", "05:00 PM"];

const CONSULTATION_TYPES: ConsultationType[] = ["In-Person", "Video Call"];

export function BookAppointmentScreen({
  doctorId,
  doctors,
  onBack,
  onConfirm,
}: BookAppointmentScreenProps) {
  const doctor = doctors.find((d) => d.id === doctorId) ?? doctors[0];

  const [selectedDate, setSelectedDate] = useState(DATES[0]);
  const [selectedTime, setSelectedTime] = useState(TIMES[1]);
  const [selectedType, setSelectedType] =
    useState<ConsultationType>("In-Person");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Doctors"
          className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">
          Book Appointment
        </h1>
      </div>

      {/* Doctor Summary Card */}
      <div className="flex items-center gap-4 rounded-2xl border border-sky-200/80 bg-[#E0F2FE] p-5">
        <DoctorAvatar
          src={doctor.imageUrl}
          name={doctor.name}
          className="h-16 w-16 rounded-xl"
        />
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#0F172A]">{doctor.name}</h2>
          <p className="text-sm font-semibold text-[#0284C7]">
            {doctor.specialty}
          </p>
          <p className="text-sm text-slate-600">{doctor.hospital}</p>
        </div>
      </div>

      {/* Date Selection */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">Select Date</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {DATES.map((date) => {
            const active = selectedDate === date;
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={`min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-medium tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  active
                    ? "bg-[#0284C7] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {date.split(",")[0]}
              </button>
            );
          })}
        </div>
      </section>

      {/* Time Slot Selection */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">
          Select Time Slot
        </h2>
        <div className="flex flex-wrap gap-3">
          {TIMES.map((time) => {
            const active = selectedTime === time;
            return (
              <button
                key={time}
                type="button"
                onClick={() => setSelectedTime(time)}
                className={`min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-medium tabular-nums whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  active
                    ? "bg-[#0284C7] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {time}
              </button>
            );
          })}
        </div>
      </section>

      {/* Consultation Type */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#0F172A]">
          Consultation Type
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {CONSULTATION_TYPES.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  active
                    ? "bg-[#0284C7] text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </section>

      {/* Confirm CTA */}
      <div className="pt-4">
        <button
          type="button"
          onClick={() =>
            onConfirm(
              doctor.id,
              doctor.name,
              doctor.specialty,
              selectedDate,
              selectedTime,
              selectedType
            )
          }
          className="flex h-12 min-h-[48px] w-full items-center justify-center rounded-xl bg-[#0284C7] px-6 text-base font-semibold text-white transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          Confirm Booking
        </button>
      </div>
    </div>
  );
}
