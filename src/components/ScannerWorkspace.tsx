import {
  Check,
  Copy,
  FileCode2,
  FolderUp,
  Paperclip,
  ShieldAlert,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  type DragEvent,
  type InputHTMLAttributes,
  useRef,
  useState,
} from "react";
import type { DeepAuditReport, ScannedFileItem, Severity } from "../types/cyber";

interface ScannerWorkspaceProps {
  attachedFiles: ScannedFileItem[];
  deepReport: DeepAuditReport | null;
  isAnalyzing: boolean;
  onAttachFiles: (files: FileList | File[]) => Promise<void>;
  onRemoveFile: (id: string) => void;
  onClearAttachments: () => void;
  onRunDeepAudit: (notes: string) => Promise<void>;
  onSpeakSummary: (text: string) => Promise<void>;
  onAskAgentAboutFile: (file: ScannedFileItem) => void;
}

const FOLDER_INPUT_ATTRS = {
  webkitdirectory: "",
  directory: "",
} as InputHTMLAttributes<HTMLInputElement>;

const SEVERITY_STYLE: Record<Severity, { label: string; color: string }> = {
  critical: { label: "حرج", color: "text-[#ff5a7a]" },
  high: { label: "مرتفع", color: "text-[#ff5a7a]" },
  medium: { label: "متوسط", color: "text-[#ffb648]" },
  low: { label: "منخفض", color: "text-[#19d6c0]" },
};

export function ScannerWorkspace({
  attachedFiles,
  deepReport,
  isAnalyzing,
  onAttachFiles,
  onRemoveFile,
  onClearAttachments,
  onRunDeepAudit,
  onSpeakSummary,
  onAskAgentAboutFile,
}: ScannerWorkspaceProps) {
  const [notes, setNotes] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [copiedRules, setCopiedRules] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  const allLocalFindings = attachedFiles.flatMap((f) => f.localFindings);
  const totalBytes = attachedFiles.reduce((sum, f) => sum + f.size, 0);

  const handleDrop = async (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await onAttachFiles(e.dataTransfer.files);
    }
  };

  const handleCopyRules = async () => {
    if (!deepReport?.hardeningRules.length) return;
    try {
      await navigator.clipboard.writeText(deepReport.hardeningRules.join("\n"));
      setCopiedRules(true);
      setTimeout(() => setCopiedRules(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload & Folder Drop Zone */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => void handleDrop(e)}
        className={`rounded-2xl border p-6 transition-colors ${
          isDragging
            ? "border-[#19d6c0] bg-[#19d6c0]/5"
            : "border-[#272f52] bg-[#11162a]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void onAttachFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          {...FOLDER_INPUT_ATTRS}
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void onAttachFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-[#eef0f9]">
              فحص الملفات والمجلدات ومنع تسريب البيانات
            </h1>
            <p className="text-sm text-[#8690b8]">
              اسحب وأفلت أي ملفات أو مجلد مشروع كامل. يتم الفحص الساكن محلياً
              فوراً ثم التدقيق العميق بمجلس الوكلاء الثلاثة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#272f52] bg-[#171d38] px-4 py-2.5 text-sm font-semibold text-[#eef0f9] hover:border-[#19d6c0]"
            >
              <Paperclip className="h-4 w-4 text-[#19d6c0]" aria-hidden="true" />
              <span>إرفاق ملفات</span>
            </button>

            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#19d6c0] px-4 py-2.5 text-sm font-bold text-[#0a0e1a] hover:bg-[#14b8a6]"
            >
              <FolderUp className="h-4 w-4" aria-hidden="true" />
              <span>إرفاق مجلد كامل</span>
            </button>
          </div>
        </div>

        {attachedFiles.length > 0 && (
          <div className="mt-6 space-y-4 border-t border-[#272f52] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#8690b8] tabular-nums">
                <span>
                  الملفات المرفوعة:{" "}
                  <strong className="text-[#eef0f9]">
                    {attachedFiles.length}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  الحجم الكلي:{" "}
                  <strong className="text-[#eef0f9]">
                    {(totalBytes / 1024).toFixed(1)} KB
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  تنبيهات الفحص الساكن المحلي:{" "}
                  <strong
                    className={
                      allLocalFindings.length > 0
                        ? "text-[#ff5a7a]"
                        : "text-[#19d6c0]"
                    }
                  >
                    {allLocalFindings.length}
                  </strong>
                </span>
              </div>

              <button
                type="button"
                onClick={onClearAttachments}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#ff5a7a] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إفراغ القائمة</span>
              </button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ملاحظات اختيارية للفحص (مثلاً: ركز على تسريب المفاتيح أو ثغرات API)..."
                className="flex-1 min-h-[44px] rounded-xl border border-[#272f52] bg-[#171d38] px-3.5 py-2 text-sm text-[#eef0f9] placeholder:text-[#8690b8] focus:border-[#19d6c0] focus:outline-none"
              />
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={() => void onRunDeepAudit(notes)}
                className="min-h-[44px] whitespace-nowrap rounded-xl bg-[#19d6c0] px-5 py-2.5 text-sm font-bold text-[#0a0e1a] transition-colors hover:bg-[#14b8a6] disabled:opacity-50"
              >
                {isAnalyzing
                  ? "جاري التدقيق الفائق..."
                  : "بدء التدقيق الفائق (Multi-Agent)"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Deep Audit Report */}
      {deepReport && (
        <section className="space-y-6 rounded-2xl border border-[#19d6c0]/40 bg-[#11162a] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#272f52] pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-3 text-sm font-bold">
                <span
                  className={
                    deepReport.overallVerdict === "critical"
                      ? "text-[#ff5a7a]"
                      : deepReport.overallVerdict === "warning"
                        ? "text-[#ffb648]"
                        : "text-[#19d6c0]"
                  }
                >
                  {deepReport.overallVerdict === "critical"
                    ? "تهديد حرج يتطلب معالجة فورية"
                    : deepReport.overallVerdict === "warning"
                      ? "تحذير أمني — توجد نقاط ضعف"
                      : "مستوى أمان جيد"}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-[#eef0f9]">
                  مؤشر المخاطرة: {deepReport.riskScore}/100
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#eef0f9]">
                {deepReport.executiveSummary}
              </p>
            </div>

            {deepReport.spokenSummary && (
              <button
                type="button"
                onClick={() => void onSpeakSummary(deepReport.spokenSummary)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border border-[#19d6c0]/40 bg-[#19d6c0]/10 px-4 py-2 text-xs font-bold text-[#19d6c0] hover:bg-[#19d6c0]/20 whitespace-nowrap"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>سماع الملخص الصوتي</span>
              </button>
            )}
          </div>

          {/* Consensus Votes */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#eef0f9]">
              تصويت مجلس الوكلاء الثلاثة (Consensus Engine)
            </h2>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-[#272f52] bg-[#171d38] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#19d6c0]">مدقق الشيفرة</span>
                  <span className="font-mono tabular-nums text-[#eef0f9]">
                    {deepReport.consensusVotes.codeAuditor.score}/100
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#8690b8]">
                  {deepReport.consensusVotes.codeAuditor.verdict}
                </p>
              </div>

              <div className="rounded-xl border border-[#272f52] bg-[#171d38] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#19d6c0]">صائد التسريبات</span>
                  <span className="font-mono tabular-nums text-[#eef0f9]">
                    {deepReport.consensusVotes.leakHunter.score}/100
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#8690b8]">
                  {deepReport.consensusVotes.leakHunter.verdict}
                </p>
              </div>

              <div className="rounded-xl border border-[#272f52] bg-[#171d38] p-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#19d6c0]">
                    محلل التهديدات MITRE
                  </span>
                  <span className="font-mono tabular-nums text-[#eef0f9]">
                    {deepReport.consensusVotes.threatAnalyst.score}/100
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#8690b8]">
                  {deepReport.consensusVotes.threatAnalyst.verdict}
                </p>
              </div>
            </div>
          </div>

          {/* ReAct Trace */}
          {deepReport.reactTrace.length > 0 && (
            <div className="space-y-2.5">
              <h2 className="text-sm font-bold text-[#eef0f9]">
                مسار التفكير والاستنتاج (ReAct Loop)
              </h2>
              <div className="divide-y divide-[#272f52] rounded-xl border border-[#272f52] bg-[#0a0e1a]/50">
                {deepReport.reactTrace.map((step, idx) => (
                  <div
                    key={`${step.phase}-${idx}`}
                    className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4 text-xs"
                  >
                    <span className="font-bold text-[#19d6c0] whitespace-nowrap shrink-0">
                      {step.phase}
                    </span>
                    <span className="text-[#eef0f9] leading-relaxed">
                      {step.detail}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Deep Findings */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[#eef0f9]">
              النتائج والثغرات المكتشفة ({deepReport.findings.length})
            </h2>
            {deepReport.findings.length === 0 ? (
              <p className="text-xs text-[#19d6c0]">
                لم يرصد التدقيق العميق ثغرات حرجة في الملفات المرفوعة.
              </p>
            ) : (
              <div className="space-y-3">
                {deepReport.findings.map((finding, idx) => {
                  const sev = SEVERITY_STYLE[finding.severity] || SEVERITY_STYLE.medium;
                  return (
                    <div
                      key={`${finding.title}-${idx}`}
                      className="rounded-xl border border-[#272f52] bg-[#171d38] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#eef0f9]">
                          {finding.title}
                        </h3>
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`font-bold ${sev.color}`}>
                            {sev.label}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#8690b8]">
                            {finding.mitreTactic}
                          </span>
                        </div>
                      </div>
                      <p className="font-mono text-xs text-[#19d6c0]">
                        {finding.filePath}
                      </p>
                      <p className="text-xs leading-relaxed text-[#eef0f9]">
                        {finding.description}
                      </p>
                      <p className="text-xs leading-relaxed text-[#8690b8] border-t border-[#272f52] pt-2">
                        <strong className="text-[#19d6c0]">الحل الوقائي:</strong>{" "}
                        {finding.remediation}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Hardening Rules */}
          {deepReport.hardeningRules.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-[#eef0f9]">
                  قواعد التحصين والحماية المقترحة
                </h2>
                <button
                  type="button"
                  onClick={() => void handleCopyRules()}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#272f52] bg-[#171d38] px-3 py-1.5 text-xs font-medium text-[#eef0f9] hover:border-[#19d6c0]"
                >
                  {copiedRules ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#19d6c0]" aria-hidden="true" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>نسخ القواعد</span>
                    </>
                  )}
                </button>
              </div>
              <ul className="space-y-1.5 rounded-xl border border-[#272f52] bg-[#0a0e1a]/70 p-4 text-xs font-mono text-[#eef0f9] list-disc pr-5">
                {deepReport.hardeningRules.map((rule) => (
                  <li key={rule} className="leading-relaxed">
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Local Findings & File Tree */}
      {attachedFiles.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Attached Files List */}
          <section className="lg:col-span-5 rounded-2xl border border-[#272f52] bg-[#11162a] p-5 space-y-4">
            <h2 className="text-base font-bold text-[#eef0f9]">
              شجرة الملفات المرفقة
            </h2>
            <div className="max-h-[420px] overflow-y-auto divide-y divide-[#272f52]">
              {attachedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <FileCode2
                      className="h-4 w-4 shrink-0 text-[#19d6c0]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs text-[#eef0f9]">
                        {file.relativePath}
                      </p>
                      <p className="text-[11px] text-[#8690b8] tabular-nums">
                        {(file.size / 1024).toFixed(1)} KB
                        {file.localFindings.length > 0 && (
                          <span className="text-[#ff5a7a] font-semibold">
                            {" "}
                            · {file.localFindings.length} تنبيه
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onAskAgentAboutFile(file)}
                      className="rounded-lg border border-[#272f52] bg-[#171d38] px-2.5 py-1 text-[11px] font-medium text-[#19d6c0] hover:border-[#19d6c0]"
                    >
                      اسأل الوكيل
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveFile(file.id)}
                      aria-label={`حذف ${file.name}`}
                      className="text-xs text-[#8690b8] hover:text-[#ff5a7a]"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Immediate Local Static Findings */}
          <section className="lg:col-span-7 rounded-2xl border border-[#272f52] bg-[#11162a] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-bold text-[#eef0f9]">
                نتائج الفحص الساكن الفوري (Local Secret & Sink Scan)
              </h2>
              <span className="font-mono text-xs text-[#8690b8] tabular-nums">
                {allLocalFindings.length} مؤشر
              </span>
            </div>

            {allLocalFindings.length === 0 ? (
              <div className="rounded-xl border border-[#272f52] bg-[#171d38]/50 p-6 text-center space-y-2">
                <p className="text-sm font-medium text-[#19d6c0]">
                  لم يرصد الفحص الساكن المحلي مفاتيح مسربة أو دوال حقن مباشرة.
                </p>
                <p className="text-xs text-[#8690b8]">
                  اضغط &ldquo;بدء التدقيق الفائق&rdquo; أعلاه لتحليل المنطق
                  البرمجي والاحتمالات المعقدة بالذكاء الاصطناعي.
                </p>
              </div>
            ) : (
              <div className="max-h-[420px] overflow-y-auto space-y-3">
                {allLocalFindings.map((finding) => {
                  const sev = SEVERITY_STYLE[finding.severity];
                  return (
                    <div
                      key={finding.id}
                      className="rounded-xl border border-[#272f52] bg-[#171d38] p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <ShieldAlert
                            className={`h-4 w-4 shrink-0 ${sev.color}`}
                            aria-hidden="true"
                          />
                          <h3 className="text-sm font-bold text-[#eef0f9]">
                            {finding.title}
                          </h3>
                        </div>
                        <span className={`text-xs font-bold ${sev.color}`}>
                          {sev.label}
                        </span>
                      </div>

                      <p className="font-mono text-xs text-[#19d6c0] tabular-nums">
                        {finding.filePath}
                        {finding.lineNumber ? `:${finding.lineNumber}` : ""} ·{" "}
                        {finding.mitreTactic}
                      </p>

                      <pre className="overflow-x-auto rounded-lg bg-[#0a0e1a] p-2.5 font-mono text-xs text-[#eef0f9]">
                        {finding.excerpt}
                      </pre>

                      <p className="text-xs text-[#8690b8]">
                        {finding.recommendation}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
