import { Trash2 } from "lucide-react";
import type { AgentMemoryState } from "../types/cyber";

interface MemoryPanelProps {
  memory: AgentMemoryState;
  onClearMemory: () => void;
}

export function MemoryPanel({ memory, onClearMemory }: MemoryPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#eef0f9]">
            الذاكرة السيبرانية وسجل الحوادث
          </h1>
          <p className="text-sm text-[#8690b8]">
            يتعلم الوكيل من نتائج الفحص السابقة لحماية ملفاتك ومجلداتك مستقبلاً
          </p>
        </div>

        <button
          type="button"
          onClick={onClearMemory}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#272f52] bg-[#11162a] px-4 py-2 text-xs font-semibold text-[#ff5a7a] hover:border-[#ff5a7a]/50"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          <span>تصفير الذاكرة</span>
        </button>
      </div>

      {/* Procedural Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#272f52] bg-[#11162a] p-5 space-y-1">
          <p className="text-xs font-medium text-[#8690b8]">
            عمليات التدقيق المنجزة
          </p>
          <p className="font-mono text-3xl font-bold text-[#eef0f9] tabular-nums">
            {memory.totalScans}
          </p>
        </div>

        <div className="rounded-2xl border border-[#272f52] bg-[#11162a] p-5 space-y-1">
          <p className="text-xs font-medium text-[#8690b8]">
            التهديدات والثغرات المرصودة
          </p>
          <p className="font-mono text-3xl font-bold text-[#ff5a7a] tabular-nums">
            {memory.threatsBlocked}
          </p>
        </div>

        <div className="rounded-2xl border border-[#272f52] bg-[#11162a] p-5 space-y-1">
          <p className="text-xs font-medium text-[#8690b8]">
            الأنماط الأمنية المتعلمة
          </p>
          <p className="font-mono text-3xl font-bold text-[#19d6c0] tabular-nums">
            {memory.learnedPatterns.length}
          </p>
        </div>
      </div>

      {/* Episodic Memory */}
      <section className="rounded-2xl border border-[#272f52] bg-[#11162a] p-6 space-y-4">
        <h2 className="text-base font-bold text-[#eef0f9]">
          الذاكرة العرضية (سجل عمليات الفحص)
        </h2>

        {memory.episodicIncidents.length === 0 ? (
          <p className="text-sm text-[#8690b8]">
            لم تُسجل عمليات تدقيق عميق بعد. أرفق ملفاتك أو مجلدك في تبويب الفحص
            لبدء التعلّم.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-[#272f52] text-xs text-[#8690b8]">
                  <th className="py-3 font-medium">الهدف المفحوص</th>
                  <th className="py-3 font-medium">التقييم</th>
                  <th className="py-3 font-medium">درجة الخطر</th>
                  <th className="py-3 font-medium">النتائج</th>
                  <th className="py-3 font-medium">التوقيت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#272f52]/60">
                {memory.episodicIncidents.map((inc) => (
                  <tr key={inc.id}>
                    <td className="py-3 font-mono text-xs text-[#eef0f9]">
                      {inc.targetSummary}
                    </td>
                    <td className="py-3 text-xs font-bold">
                      <span
                        className={
                          inc.verdict === "critical"
                            ? "text-[#ff5a7a]"
                            : inc.verdict === "warning"
                              ? "text-[#ffb648]"
                              : "text-[#19d6c0]"
                        }
                      >
                        {inc.verdict === "critical"
                          ? "حرج"
                          : inc.verdict === "warning"
                            ? "تحذير"
                            : "آمن"}
                      </span>
                    </td>
                    <td className="py-3 font-mono text-xs tabular-nums text-[#eef0f9]">
                      {inc.riskScore}/100
                    </td>
                    <td className="py-3 font-mono text-xs tabular-nums text-[#8690b8]">
                      {inc.findingsCount}
                    </td>
                    <td className="py-3 text-xs tabular-nums text-[#8690b8]">
                      {inc.timestamp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Semantic Memory */}
      <section className="rounded-2xl border border-[#272f52] bg-[#11162a] p-6 space-y-3">
        <h2 className="text-base font-bold text-[#eef0f9]">
          الأنماط الأمنية المكتسبة (Semantic Memory)
        </h2>
        {memory.learnedPatterns.length === 0 ? (
          <p className="text-sm text-[#8690b8]">
            ستظهر هنا أنماط الهجوم والثغرات التي يكتشفها الوكيل لتجنبها في
            مشاريعك القادمة.
          </p>
        ) : (
          <ul className="space-y-2 list-disc pr-5 text-sm text-[#eef0f9]">
            {memory.learnedPatterns.map((pattern) => (
              <li key={pattern}>{pattern}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
