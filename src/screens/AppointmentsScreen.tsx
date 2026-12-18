import { ArrowLeft, Calendar } from "lucide-react";
import { useState } from "react";
import type { Appointment } from "../types/medical";

interface AppointmentsScreenProps {
  appointments: Appointment[];
  onBack: () => void;
  onCancel: (id: string) => void;
}

export function AppointmentsScreen({
  appointments,
  onBack,
  onCancel,
}: AppointmentsScreenProps) {
  const [selectedTab, setSelectedTab] = useState<"Upcoming" | "Past">(
    "Upcoming"
  );

  const filtered = appointments.filter((appt) =>
    selectedTab === "Upcoming"
      ? appt.status === "Upcoming"
      : appt.status !== "Upcoming"
  );

  return (
    <div className="space-y-6">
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
          My Appointments
        </h1>
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Filter appointments"
        className="inline-flex rounded-xl bg-slate-200/70 p-1"
      >
        {(["Upcoming", "Past"] as const).map((tab) => {
          const active = selectedTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedTab(tab)}
              className={`min-h-[40px] whitespace-nowrap rounded-lg px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                active
                  ? "bg-white text-[#0F172A] shadow-xs"
                  : "text-slate-600 hover:text-[#0F172A]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Appointment List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-500">
            No appointments found.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((appt) => (
            <div
              key={appt.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-bold text-[#0F172A]">
                    {appt.doctorName}
                  </h2>
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      appt.status === "Upcoming"
                        ? "text-[#0284C7]"
                        : appt.status === "Cancelled"
                          ? "text-[#DC2626]"
                          : "text-[#16A34A]"
                    }`}
                  >
                    {appt.status}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="font-medium text-[#0284C7]">
                    {appt.specialty}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{appt.type}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2 text-sm text-slate-700 tabular-nums">
                  <Calendar
                    className="h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>
                    {appt.date} at {appt.time}
                  </span>
                </div>

                {appt.status === "Upcoming" && (
                  <button
                    type="button"
                    onClick={() => onCancel(appt.id)}
                    className="min-h-[40px] whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold text-[#DC2626] transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626]"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
