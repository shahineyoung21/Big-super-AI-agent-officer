import {
  Activity,
  Bot,
  Calendar,
  ChevronRight,
  HeartPulse,
  Pill,
  User,
} from "lucide-react";
import { PATIENT_PROFILE } from "../data/medicalRepository";
import type { Appointment, Screen, VitalLog } from "../types/medical";

interface HomeScreenProps {
  appointments: Appointment[];
  vitals: VitalLog[];
  onNavigate: (screen: Screen) => void;
}

export function HomeScreen({
  appointments,
  vitals,
  onNavigate,
}: HomeScreenProps) {
  const upcoming = appointments.find((appt) => appt.status === "Upcoming");

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Welcome back,</p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
            {PATIENT_PROFILE.name}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate("profile")}
          aria-label="Open patient profile"
          className="flex h-12 w-12 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#E0F2FE] text-[#0284C7] transition-colors hover:bg-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <User className="h-6 w-6" aria-hidden="true" />
        </button>
      </section>

      {/* Quick Actions */}
      <section aria-labelledby="quick-actions-heading" className="space-y-4">
        <h2
          id="quick-actions-heading"
          className="text-lg font-bold text-[#0F172A]"
        >
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate("doctors")}
            className="group flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center transition-colors hover:border-[#0284C7] hover:bg-sky-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <HeartPulse
              className="h-8 w-8 text-[#0284C7] transition-transform group-hover:scale-105"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-[#0F172A] whitespace-nowrap">
              Find Doctor
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("ai")}
            className="group flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center transition-colors hover:border-[#0284C7] hover:bg-sky-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <Bot
              className="h-8 w-8 text-[#0284C7] transition-transform group-hover:scale-105"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-[#0F172A] whitespace-nowrap">
              AI Assistant
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("vitals")}
            className="group flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center transition-colors hover:border-[#0284C7] hover:bg-sky-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <Activity
              className="h-8 w-8 text-[#0284C7] transition-transform group-hover:scale-105"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-[#0F172A] whitespace-nowrap">
              Vitals Tracker
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("medications")}
            className="group flex min-h-[112px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-center transition-colors hover:border-[#0284C7] hover:bg-sky-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <Pill
              className="h-8 w-8 text-[#0284C7] transition-transform group-hover:scale-105"
              aria-hidden="true"
            />
            <span className="text-sm font-semibold text-[#0F172A] whitespace-nowrap">
              Medications
            </span>
          </button>
        </div>
      </section>

      {/* Next Appointment Banner */}
      <section aria-labelledby="next-appointment-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="next-appointment-heading"
            className="text-lg font-bold text-[#0F172A]"
          >
            Next Appointment
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("appointments")}
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1] whitespace-nowrap shrink-0"
          >
            <span>View All</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {upcoming ? (
          <div className="rounded-2xl bg-[#E0F2FE] p-5 sm:p-6 border border-sky-200/80">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {upcoming.doctorName}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-sm text-sky-900">
                  <span>{upcoming.specialty}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#0369A1]">
                    {upcoming.type}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#0F172A] tabular-nums">
                <Calendar className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>
                  {upcoming.date} at {upcoming.time}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
            <p className="text-sm text-slate-600">
              No upcoming appointments. Book one today!
            </p>
            <button
              type="button"
              onClick={() => onNavigate("doctors")}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0284C7] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0369A1]"
            >
              Find a Doctor
            </button>
          </div>
        )}
      </section>

      {/* Health Vitals Summary */}
      <section aria-labelledby="health-vitals-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="health-vitals-heading"
            className="text-lg font-bold text-[#0F172A]"
          >
            Health Vitals
          </h2>
          <button
            type="button"
            onClick={() => onNavigate("vitals")}
            className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-[#0284C7] hover:text-[#0369A1] whitespace-nowrap shrink-0"
          >
            <span>Details</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {vitals.slice(0, 4).map((vital) => (
            <div
              key={vital.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-1.5"
            >
              <p className="text-xs font-medium text-slate-500 truncate">
                {vital.title}
              </p>
              <p className="font-mono text-2xl font-bold text-[#0F172A] tabular-nums">
                {vital.value}
              </p>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[#0D9488]">{vital.unit}</span>
                <span className="text-slate-500">{vital.status}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
