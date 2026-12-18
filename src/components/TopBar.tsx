import {
  Activity,
  Calendar,
  Home,
  Pill,
  Stethoscope,
} from "lucide-react";
import type { Screen } from "../types/medical";

interface TopBarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

const NAV_ITEMS: { id: Screen; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "doctors", label: "Doctors" },
  { id: "appointments", label: "Appointments" },
  { id: "vitals", label: "Vitals" },
  { id: "medications", label: "Medications" },
];

export function TopBar({ currentScreen, onNavigate }: TopBarProps) {
  const isNavActive = (id: Screen) => {
    if (id === "doctors" && currentScreen === "book") return true;
    return currentScreen === id;
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="whitespace-nowrap shrink-0 text-left text-xl font-bold tracking-tight text-[#0284C7] transition-colors hover:text-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7]"
          >
            MediCare
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`whitespace-nowrap shrink-0 py-2 text-sm font-medium transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0284C7] ${
                    active
                      ? "border-[#0284C7] text-[#0284C7]"
                      : "border-transparent text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("ai")}
              className={`whitespace-nowrap shrink-0 min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                currentScreen === "ai"
                  ? "bg-[#0369A1] text-white"
                  : "bg-[#0284C7] text-white hover:bg-[#0369A1]"
              }`}
            >
              AI Assistant
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              currentScreen === "home" ? "text-[#0284C7]" : "text-slate-500"
            }`}
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("doctors")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              currentScreen === "doctors" || currentScreen === "book"
                ? "text-[#0284C7]"
                : "text-slate-500"
            }`}
          >
            <Stethoscope className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">Doctors</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("appointments")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              currentScreen === "appointments"
                ? "text-[#0284C7]"
                : "text-slate-500"
            }`}
          >
            <Calendar className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">Visits</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("vitals")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              currentScreen === "vitals" ? "text-[#0284C7]" : "text-slate-500"
            }`}
          >
            <Activity className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">Vitals</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("medications")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 transition-colors ${
              currentScreen === "medications"
                ? "text-[#0284C7]"
                : "text-slate-500"
            }`}
          >
            <Pill className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">Meds</span>
          </button>
        </div>
      </nav>
    </>
  );
}
