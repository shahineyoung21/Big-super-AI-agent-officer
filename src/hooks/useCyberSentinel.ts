import { useCallback, useEffect, useRef, useState } from "react";
import type {
  AgentMemoryState,
  DeepAuditReport,
  ScannedFileItem,
  SentinelMessage,
  WorkspaceTab,
} from "../types/cyber";
import { processAttachedFiles } from "../utils/localScanner";

const STORAGE_CHAT_KEY = "cyber_sentinel_chat_v1";
const STORAGE_MEMORY_KEY = "cyber_sentinel_memory_v1";

const INITIAL_MESSAGES: SentinelMessage[] = [
  {
    id: "welcome-1",
    role: "assistant",
    text: "أهلاً بك. أنا Cyber Sentinel — وكيلك السيبراني الدفاعي. يمكنك التحدث معي بالصوت أو النص، أو إرفاق أي ملف أو مجلد كامل لأفحصه فوراً بحثاً عن الثغرات، المفاتيح المسربة، ومحاولات الاختراق وسحب البيانات.",
    timestamp: Date.now(),
  },
];

const INITIAL_MEMORY: AgentMemoryState = {
  totalScans: 0,
  threatsBlocked: 0,
  episodicIncidents: [],
  learnedPatterns: [],
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().slice(0, 10);
  }
  return Math.random().toString(36).slice(2, 12);
}

function serializeAttachmentsForApi(files: ScannedFileItem[]) {
  return files
    .filter((f) => f.kind === "text" || f.kind === "media")
    .slice(0, 60)
    .map((f) => ({
      name: f.name,
      relativePath: f.relativePath,
      mimeType: f.mimeType,
      size: f.size,
      kind: f.kind,
      content: f.content,
      base64Data: f.base64Data,
    }));
}

export function useCyberSentinel() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("chat");
  const [messages, setMessages] = useState<SentinelMessage[]>(() =>
    loadFromStorage(STORAGE_CHAT_KEY, INITIAL_MESSAGES)
  );
  const [memory, setMemory] = useState<AgentMemoryState>(() =>
    loadFromStorage(STORAGE_MEMORY_KEY, INITIAL_MEMORY)
  );
  const [attachedFiles, setAttachedFiles] = useState<ScannedFileItem[]>([]);
  const [deepReport, setDeepReport] = useState<DeepAuditReport | null>(null);

  const [isSending, setIsSending] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(
    null
  );
  const [loadingSpeechId, setLoadingSpeechId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    try {
      const sanitized = messages.slice(-30).map((m) => ({
        ...m,
        audioBase64: undefined,
      }));
      window.localStorage.setItem(STORAGE_CHAT_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_MEMORY_KEY, JSON.stringify(memory));
    } catch {
      // Ignore storage errors
    }
  }, [memory]);

  const stopSpeech = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeakingMessageId(null);
  }, []);

  const playBase64Audio = useCallback(
    (msgId: string, base64: string, mimeType = "audio/wav") => {
      stopSpeech();
      const audio = new Audio(`data:${mimeType};base64,${base64}`);
      audioRef.current = audio;
      setSpeakingMessageId(msgId);
      audio.onended = () => {
        setSpeakingMessageId(null);
        audioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingMessageId(null);
        audioRef.current = null;
      };
      void audio.play().catch(() => {
        setSpeakingMessageId(null);
      });
    },
    [stopSpeech]
  );

  const speakMessage = useCallback(
    async (msgId: string, text: string, cachedBase64?: string, cachedMime?: string) => {
      if (speakingMessageId === msgId) {
        stopSpeech();
        return;
      }
      if (cachedBase64) {
        playBase64Audio(msgId, cachedBase64, cachedMime || "audio/wav");
        return;
      }

      setLoadingSpeechId(msgId);
      setErrorMsg(null);
      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };
        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || "تعذر توليد الصوت.");
        }
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? {
                  ...m,
                  audioBase64: data.audioBase64,
                  audioMimeType: data.mimeType || "audio/wav",
                }
              : m
          )
        );
        playBase64Audio(msgId, data.audioBase64, data.mimeType || "audio/wav");
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "تعذر تشغيل النطق الصوتي."
        );
      } finally {
        setLoadingSpeechId(null);
      }
    },
    [playBase64Audio, speakingMessageId, stopSpeech]
  );

  const attachFiles = useCallback(async (fileList: FileList | File[]) => {
    setErrorMsg(null);
    const processed = await processAttachedFiles(fileList);
    if (processed.length === 0) {
      setErrorMsg("لم يتم العثور على ملفات صالحة للفحص داخل الاختيار.");
      return;
    }
    setAttachedFiles((prev) => {
      const existingPaths = new Set(prev.map((f) => f.relativePath));
      const merged = [...prev];
      for (const item of processed) {
        if (!existingPaths.has(item.relativePath)) {
          merged.push(item);
        }
      }
      return merged.slice(0, 120);
    });
  }, []);

  const removeAttachedFile = useCallback((id: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const clearAttachments = useCallback(() => {
    setAttachedFiles([]);
    setDeepReport(null);
  }, []);

  const buildMemoryContextString = useCallback(() => {
    const recentIncidents = memory.episodicIncidents
      .slice(0, 3)
      .map(
        (inc) =>
          `- ${inc.targetSummary}: ${inc.verdict} (درجة الخطر ${inc.riskScore}/100)`
      )
      .join("\n");
    const patterns = memory.learnedPatterns.slice(0, 6).join("، ");
    return `إجمالي الفحوصات: ${memory.totalScans} | التهديدات المرصودة: ${memory.threatsBlocked}\n${
      recentIncidents ? `أحدث الحوادث:\n${recentIncidents}\n` : ""
    }${patterns ? `الأنماط المتعلمة: ${patterns}` : ""}`;
  }, [memory]);

  const sendChatMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed && attachedFiles.length === 0) return;

      setErrorMsg(null);
      const attachedNames = attachedFiles.map((f) => f.relativePath);

      const userMsg: SentinelMessage = {
        id: makeId(),
        role: "user",
        text:
          trimmed ||
          `افحص المرفقات التالية أمنياً (${attachedNames.length} ملف): ${attachedNames
            .slice(0, 5)
            .join("، ")}`,
        timestamp: Date.now(),
        attachedNames: attachedNames.length > 0 ? attachedNames : undefined,
      };

      setMessages((prev) => [...prev, userMsg]);
      setIsSending(true);

      try {
        const history = messages.slice(-8).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: trimmed,
            history,
            attachments: serializeAttachmentsForApi(attachedFiles),
            memoryContext: buildMemoryContextString(),
          }),
        });

        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          throw new Error(data.error || "حدث خطأ أثناء التواصل مع الوكيل.");
        }

        const assistantId = makeId();
        const assistantMsg: SentinelMessage = {
          id: assistantId,
          role: "assistant",
          text: data.reply,
          timestamp: Date.now(),
        };

        setMessages((prev) => [...prev, assistantMsg]);

        if (autoSpeak) {
          void speakMessage(assistantId, data.reply);
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "تعذر إرسال الرسالة للوكيل.";
        setErrorMsg(msg);
        setMessages((prev) => [
          ...prev,
          {
            id: makeId(),
            role: "assistant",
            text: msg,
            timestamp: Date.now(),
            isError: true,
          },
        ]);
      } finally {
        setIsSending(false);
      }
    },
    [attachedFiles, autoSpeak, buildMemoryContextString, messages, speakMessage]
  );

  const runDeepAudit = useCallback(
    async (userNotes = "") => {
      if (attachedFiles.length === 0) {
        setErrorMsg("أرفق ملفاً أو مجلداً أولاً لبدء التدقيق الفائق.");
        return;
      }

      setErrorMsg(null);
      setIsAnalyzing(true);

      const allLocalFindings = attachedFiles.flatMap((f) => f.localFindings);
      const localSummary = allLocalFindings
        .slice(0, 40)
        .map(
          (f) =>
            `[${f.severity.toUpperCase()}] ${f.filePath}${
              f.lineNumber ? `:${f.lineNumber}` : ""
            } — ${f.title} (${f.mitreTactic})`
        )
        .join("\n");

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            attachments: serializeAttachmentsForApi(attachedFiles),
            localFindingsSummary: localSummary,
            userNotes,
          }),
        });

        const data = (await res.json()) as {
          report?: DeepAuditReport;
          error?: string;
        };

        if (!res.ok || !data.report) {
          throw new Error(data.error || "تعذر إتمام التدقيق العميق.");
        }

        const report = data.report;
        setDeepReport(report);

        const tactics = Array.from(
          new Set(
            report.findings
              .map((f) => f.mitreTactic)
              .filter(Boolean)
              .slice(0, 4)
          )
        );
        const firstPath = attachedFiles[0]?.relativePath || "ملفات مرفقة";
        const targetSummary =
          attachedFiles.length === 1
            ? firstPath
            : `${attachedFiles.length} ملفات (${firstPath.split("/")[0]})`;

        setMemory((prev) => ({
          totalScans: prev.totalScans + 1,
          threatsBlocked:
            prev.threatsBlocked +
            report.findings.length +
            allLocalFindings.length,
          episodicIncidents: [
            {
              id: makeId(),
              timestamp: new Date().toLocaleString("ar-EG"),
              targetSummary,
              verdict: report.overallVerdict,
              riskScore: report.riskScore,
              findingsCount: report.findings.length,
              topMitreTactics: tactics,
            },
            ...prev.episodicIncidents,
          ].slice(0, 20),
          learnedPatterns: Array.from(
            new Set([
              ...report.findings.map((f) => f.title),
              ...prev.learnedPatterns,
            ])
          ).slice(0, 15),
        }));

        if (autoSpeak && report.spokenSummary) {
          void speakMessage(`audit-${Date.now()}`, report.spokenSummary);
        }
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "فشل التدقيق الأمني العميق."
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [attachedFiles, autoSpeak, speakMessage]
  );

  const startVoiceRecording = useCallback(async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg("المتصفح لا يدعم تسجيل الصوت من الميكروفون.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        stream.getTracks().forEach((t) => t.stop());
        streamRef.current = null;

        if (blob.size < 200) return;
        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const s = typeof reader.result === "string" ? reader.result : "";
              const idx = s.indexOf(",");
              resolve(idx >= 0 ? s.slice(idx + 1) : s);
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          });

          const res = await fetch("/api/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = (await res.json()) as {
            transcript?: string;
            error?: string;
          };
          if (!res.ok) {
            throw new Error(data.error || "تعذر تفريغ الصوت.");
          }
          if (data.transcript) {
            await sendChatMessage(data.transcript);
          }
        } catch (err) {
          setErrorMsg(
            err instanceof Error ? err.message : "تعذر تحويل الصوت إلى نص."
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      setErrorMsg("تعذر الوصول إلى الميكروفون. تحقق من أذونات المتصفح.");
    }
  }, [sendChatMessage]);

  const stopVoiceRecording = useCallback(() => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const clearChat = useCallback(() => {
    stopSpeech();
    setMessages(INITIAL_MESSAGES);
  }, [stopSpeech]);

  const clearMemory = useCallback(() => {
    setMemory(INITIAL_MEMORY);
  }, []);

  return {
    activeTab,
    setActiveTab,
    messages,
    memory,
    attachedFiles,
    deepReport,
    isSending,
    isAnalyzing,
    isRecording,
    isTranscribing,
    autoSpeak,
    setAutoSpeak,
    speakingMessageId,
    loadingSpeechId,
    errorMsg,
    setErrorMsg,
    attachFiles,
    removeAttachedFile,
    clearAttachments,
    sendChatMessage,
    runDeepAudit,
    speakMessage,
    stopSpeech,
    startVoiceRecording,
    stopVoiceRecording,
    clearChat,
    clearMemory,
  };
}
