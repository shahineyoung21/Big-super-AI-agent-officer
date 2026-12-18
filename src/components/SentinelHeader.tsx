import {
  BrainCircuit,
  FolderSearch,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import type { WorkspaceTab } from "../types/cyber";

interface SentinelHeaderProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
}

const NAV_LINKS: { id: WorkspaceTab; label: string }[] = [
  { id: "chat", label: "المحادثة الحية" },
  { id: "scanner", label: "فحص الملفات" },
  { id: "guardian", label: "حارس الجهاز" },
  { id: "memory", label: "الذاكرة الأمنية" },
];

export function SentinelHeader({
  activeTab,
  onSelectTab,
}: SentinelHeaderProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#272f52] bg-[#0a0e1a]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onSelectTab("chat")}
            className="whitespace-nowrap shrink-0 text-right text-lg sm:text-xl font-extrabold tracking-tight text-[#19d6c0] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#19d6c0]"
          >
            Cyber Sentinel
          </button>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_LINKS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#19d6c0] ${
                    active
                      ? "border-[#19d6c0] text-[#eef0f9]"
                      : "border-transparent text-[#8690b8] hover:text-[#eef0f9]"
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
              onClick={() => onSelectTab("scanner")}
              className="whitespace-nowrap shrink-0 min-h-[40px] rounded-xl bg-[#19d6c0] px-4 py-2 text-sm font-bold text-[#0a0e1a] transition-colors hover:bg-[#14b8a6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#19d6c0]"
            >
              فحص ملف أو مجلد
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="شريط التنقل السفلي"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#272f52] bg-[#11162a]/95 backdrop-blur-md md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => onSelectTab("chat")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === "chat" ? "text-[#19d6c0]" : "text-[#8690b8]"
            }`}
          >
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              المحادثة
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("scanner")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === "scanner" ? "text-[#19d6c0]" : "text-[#8690b8]"
            }`}
          >
            <FolderSearch className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              الفحص
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("guardian")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === "guardian" ? "text-[#19d6c0]" : "text-[#8690b8]"
            }`}
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              حارس الجهاز
            </span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTab("memory")}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-1 ${
              activeTab === "memory" ? "text-[#19d6c0]" : "text-[#8690b8]"
            }`}
          >
            <BrainCircuit className="h-5 w-5" aria-hidden="true" />
            <span className="text-[11px] font-medium whitespace-nowrap">
              الذاكرة
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
