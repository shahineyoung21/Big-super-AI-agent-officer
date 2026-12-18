import {
  FolderUp,
  Mic,
  Paperclip,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  type DragEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ScannedFileItem, SentinelMessage } from "../types/cyber";

interface ChatWorkspaceProps {
  messages: SentinelMessage[];
  attachedFiles: ScannedFileItem[];
  isSending: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  autoSpeak: boolean;
  speakingMessageId: string | null;
  loadingSpeechId: string | null;
  onToggleAutoSpeak: () => void;
  onClearChat: () => void;
  onAttachFiles: (files: FileList | File[]) => Promise<void>;
  onRemoveFile: (id: string) => void;
  onSendMessage: (text: string) => Promise<void>;
  onSpeakMessage: (
    id: string,
    text: string,
    audioBase64?: string,
    audioMimeType?: string
  ) => Promise<void>;
  onStartRecording: () => Promise<void>;
  onStopRecording: () => void;
  onOpenScanner: () => void;
}

const STARTER_PROMPTS = [
  "افحص الملفات المرفقة بحثاً عن ثغرات وتسريب مفاتيح API",
  "ما خطوات تحصين خادمي ومنع محاولات الاختراق وسحب البيانات؟",
  "أنشئ لي قواعد جدار حماية و CSP صارمة لتطبيق الويب",
];

const FOLDER_INPUT_ATTRS = {
  webkitdirectory: "",
  directory: "",
} as InputHTMLAttributes<HTMLInputElement>;

export function ChatWorkspace({
  messages,
  attachedFiles,
  isSending,
  isRecording,
  isTranscribing,
  autoSpeak,
  speakingMessageId,
  loadingSpeechId,
  onToggleAutoSpeak,
  onClearChat,
  onAttachFiles,
  onRemoveFile,
  onSendMessage,
  onSpeakMessage,
  onStartRecording,
  onStopRecording,
  onOpenScanner,
}: ChatWorkspaceProps) {
  const [input, setInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isSending]);

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (isSending) return;
    if (!input.trim() && attachedFiles.length === 0) return;
    const text = input;
    setInput("");
    await onSendMessage(text);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await onAttachFiles(e.dataTransfer.files);
    }
  };

  const totalLocalAlerts = attachedFiles.reduce(
    (sum, f) => sum + f.localFindings.length,
    0
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => void handleDrop(e)}
      className={`flex h-[calc(100vh-11rem)] md:h-[calc(100vh-8rem)] flex-col rounded-2xl border bg-[#11162a] transition-colors ${
        isDragging ? "border-[#19d6c0]" : "border-[#272f52]"
      }`}
    >
      {/* Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#272f52] px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-[#eef0f9]">
            Cyber Sentinel — الوكيل السيبراني المتحدث
          </h1>
          <p className="text-xs text-[#8690b8]">
            تحدث بالصوت أو النص وأرفق أي ملف أو مجلد للفحص الفوري
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleAutoSpeak}
            aria-pressed={autoSpeak}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
              autoSpeak
                ? "border-[#19d6c0]/50 bg-[#19d6c0]/10 text-[#19d6c0]"
                : "border-[#272f52] bg-[#171d38] text-[#8690b8] hover:text-[#eef0f9]"
            }`}
          >
            {autoSpeak ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{autoSpeak ? "النطق التلقائي: مفعل" : "النطق التلقائي: صامت"}</span>
          </button>

          <button
            type="button"
            onClick={onClearChat}
            aria-label="مسح المحادثة"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#272f52] bg-[#171d38] text-[#8690b8] transition-colors hover:text-[#eef0f9]"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isSpeaking = speakingMessageId === msg.id;
          const isLoadingSpeech = loadingSpeechId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed ${
                  msg.isError
                    ? "border border-[#ff5a7a]/40 bg-[#ff5a7a]/10 text-[#ff5a7a]"
                    : isUser
                      ? "border border-[#272f52] bg-[#171d38] text-[#eef0f9]"
                      : "border border-[#19d6c0]/30 bg-[#0d1528] text-[#eef0f9]"
                }`}
              >
                {msg.attachedNames && msg.attachedNames.length > 0 && (
                  <p className="mb-2 text-xs font-mono text-[#19d6c0] border-b border-[#272f52] pb-1.5">
                    مرفقات ({msg.attachedNames.length}):{" "}
                    {msg.attachedNames.slice(0, 4).join(" · ")}
                    {msg.attachedNames.length > 4
                      ? ` · +${msg.attachedNames.length - 4}`
                      : ""}
                  </p>
                )}

                <div className="whitespace-pre-wrap break-words">{msg.text}</div>

                {!isUser && !msg.isError && (
                  <div className="mt-2.5 flex items-center justify-end gap-2 border-t border-[#272f52]/60 pt-2">
                    <button
                      type="button"
                      disabled={isLoadingSpeech}
                      onClick={() =>
                        void onSpeakMessage(
                          msg.id,
                          msg.text,
                          msg.audioBase64,
                          msg.audioMimeType
                        )
                      }
                      className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-[#19d6c0] transition-colors hover:bg-[#19d6c0]/10 disabled:opacity-50"
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>إيقاف الصوت</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {isLoadingSpeech ? "جاري التوليد..." : "استماع للرد"}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex justify-end">
            <div className="rounded-2xl border border-[#272f52] bg-[#0d1528] px-4 py-3 text-xs text-[#8690b8]">
              Cyber Sentinel يحلل البيانات ويراجع قواعد الحماية...
            </div>
          </div>
        )}

        {messages.length <= 1 && (
          <div className="pt-2 space-y-2">
            <p className="text-xs font-medium text-[#8690b8]">
              أوامر سريعة للبدء:
            </p>
            <div className="flex flex-wrap gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void onSendMessage(prompt)}
                  className="min-h-[40px] rounded-xl border border-[#272f52] bg-[#171d38] px-3.5 py-2 text-xs font-medium text-[#eef0f9] transition-colors hover:border-[#19d6c0]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Attached Files Strip */}
      {attachedFiles.length > 0 && (
        <div className="border-t border-[#272f52] bg-[#0a0e1a]/70 px-4 py-2.5 sm:px-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-[#eef0f9] tabular-nums">
              مرفقات جاهزة للتحليل: {attachedFiles.length} ملف
              {totalLocalAlerts > 0 && (
                <span className="text-[#ff5a7a] font-bold">
                  {" "}
                  · {totalLocalAlerts} مؤشر خطر مكتشف محلياً
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={onOpenScanner}
              className="text-xs font-semibold text-[#19d6c0] hover:underline"
            >
              فتح لوحة التدقيق المفصل
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {attachedFiles.slice(0, 12).map((file) => (
              <div
                key={file.id}
                className="flex shrink-0 items-center gap-2 rounded-lg border border-[#272f52] bg-[#171d38] px-2.5 py-1 text-xs text-[#eef0f9]"
              >
                <span className="max-w-[160px] truncate font-mono">
                  {file.relativePath}
                </span>
                {file.localFindings.length > 0 && (
                  <span className="font-mono text-[11px] font-bold text-[#ff5a7a] tabular-nums">
                    ({file.localFindings.length})
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onRemoveFile(file.id)}
                  aria-label={`إزالة ${file.name}`}
                  className="text-[#8690b8] hover:text-[#ff5a7a]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
            {attachedFiles.length > 12 && (
              <span className="text-xs text-[#8690b8] whitespace-nowrap">
                +{attachedFiles.length - 12} ملف إضافي
              </span>
            )}
          </div>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="border-t border-[#272f52] bg-[#11162a] p-3 sm:p-4"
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

        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="إرفاق ملفات"
            aria-label="إرفاق ملفات"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#272f52] bg-[#171d38] text-[#eef0f9] transition-colors hover:border-[#19d6c0]"
          >
            <Paperclip className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => folderInputRef.current?.click()}
            title="إرفاق مجلد كامل"
            aria-label="إرفاق مجلد كامل"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#272f52] bg-[#171d38] text-[#eef0f9] transition-colors hover:border-[#19d6c0]"
          >
            <FolderUp className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() =>
              isRecording ? onStopRecording() : void onStartRecording()
            }
            disabled={isTranscribing}
            title={isRecording ? "إيقاف التسجيل" : "تحدث بالميكروفون"}
            aria-label={isRecording ? "إيقاف التسجيل" : "تحدث بالميكروفون"}
            className={`flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isRecording
                ? "border-[#ff5a7a] bg-[#ff5a7a]/20 text-[#ff5a7a]"
                : "border-[#272f52] bg-[#171d38] text-[#eef0f9] hover:border-[#19d6c0]"
            }`}
          >
            {isRecording ? (
              <Square className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Mic className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <textarea
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isRecording
                ? "جاري الاستماع لصوتك... اضغط إيقاف للإرسال"
                : isTranscribing
                  ? "جاري تفريغ الصوت..."
                  : "اكتب سؤالك الأمني أو أسقط ملفاتك/مجلدك هنا..."
            }
            className="flex-1 min-h-[44px] max-h-32 resize-none rounded-xl border border-[#272f52] bg-[#171d38] px-3.5 py-2.5 text-sm text-[#eef0f9] placeholder:text-[#8690b8] focus:border-[#19d6c0] focus:outline-none"
          />

          <button
            type="submit"
            disabled={
              isSending || (!input.trim() && attachedFiles.length === 0)
            }
            aria-label="إرسال"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#19d6c0] text-[#0a0e1a] transition-colors hover:bg-[#14b8a6] disabled:opacity-40"
          >
            <Send className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
