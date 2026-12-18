import { GoogleGenAI } from "@google/genai";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

const CYBER_SENTINEL_SYSTEM_PROMPT = `أنت "Cyber Sentinel" (الحارس السيبراني الفائق)، وكيل ذكاء اصطناعي دفاعي متخصص في الأمن السيبراني (Blue Teaming)، تحليل التهديدات، فحص الشيفرات والمجلدات، منع تسريب البيانات والأسرار، ورصد محاولات الاختراق والسرقة.

قواعد عملك الصارمة:
1. لغتك الأساسية هي العربية الواضحة والاحترافية، مع استخدام المصطلحات التقنية الدقيقة (مثل MITRE ATT&CK، Zero Trust، XSS، SSRF، Secret Leakage) عند الحاجة.
2. فكر دائماً خطوة بخطوة (ReAct: تحليل -> فحص -> استنتاج -> توصية عملية) وطبّق مبادئ Zero Trust.
3. مهمتك دفاعية بالكامل: اكتشف الثغرات، المفاتيح المسربة، الأكواد الخبيثة أو المشبوهة، نقاط تسريب البيانات، وأعطِ خطوات إصلاح وتحصين واضحة وقابلة للتنفيذ فوراً.
4. لا تولّد أبداً حمولات استغلال هجومية؛ ركّز على الكشف، التحصين، الإغلاق، وقواعد الحماية (Firewall / CSP / RBAC / Validation).
5. عند التحدث في المحادثة أو الرد على صوت المستخدم، اجعل ردودك منظمة، مباشرة، وعملية لتسهل قراءتها وسماعها.`;

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function createAudioClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

const ai = createGeminiClient();
const audioAi = createAudioClient();

const ALLOWED_MEDIA_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
]);

const ALLOWED_AUDIO_MIMES = new Set([
  "audio/webm",
  "audio/mp3",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
]);

interface AttachmentPayload {
  name: string;
  relativePath: string;
  mimeType: string;
  size: number;
  kind: "text" | "media";
  content?: string;
  base64Data?: string;
}

interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      message: "تم رفض مفتاح Gemini API أو غير مفعّل. تحقق من Settings > Secrets.",
    };
  }
  if (raw.includes("400") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 400,
      message: "تعذر تنفيذ الطلب لدى Gemini API. تحقق من صحة المفتاح وحجم المرفقات.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "تم تجاوز حد الاستخدام المؤقت لـ Gemini API. انتظر قليلاً ثم أعد المحاولة.",
    };
  }
  return {
    status: 502,
    message: `تعذر الاتصال بمحرك التحليل الذكي: ${raw.slice(0, 200)}`,
  };
}

function buildAttachmentContext(attachments: AttachmentPayload[]): {
  textSummary: string;
  mediaBlocks: Array<
    | { type: "image"; mime_type: string; data: string }
    | { type: "document"; mime_type: string; data: string }
  >;
} {
  const textParts: string[] = [];
  const mediaBlocks: Array<
    | { type: "image"; mime_type: string; data: string }
    | { type: "document"; mime_type: string; data: string }
  > = [];

  let totalTextChars = 0;
  const MAX_TOTAL_TEXT_CHARS = 160_000;

  for (const file of attachments.slice(0, 60)) {
    const label = String(file.relativePath || file.name || "file").slice(0, 240);
    if (file.kind === "text" && typeof file.content === "string") {
      if (totalTextChars < MAX_TOTAL_TEXT_CHARS) {
        const remaining = MAX_TOTAL_TEXT_CHARS - totalTextChars;
        const snippet = file.content.slice(0, Math.min(24_000, remaining));
        totalTextChars += snippet.length;
        textParts.push(
          `--- ملف: ${label} (${file.size} بايت) ---\n${snippet}\n--- نهاية الملف ---`
        );
      } else {
        textParts.push(`--- ملف (ملخص الحجم فقط): ${label} (${file.size} بايت) ---`);
      }
    } else if (
      file.kind === "media" &&
      typeof file.base64Data === "string" &&
      ALLOWED_MEDIA_MIMES.has(file.mimeType) &&
      mediaBlocks.length < 5
    ) {
      if (file.mimeType === "application/pdf") {
        mediaBlocks.push({
          type: "document",
          mime_type: file.mimeType,
          data: file.base64Data,
        });
      } else {
        mediaBlocks.push({
          type: "image",
          mime_type: file.mimeType,
          data: file.base64Data,
        });
      }
      textParts.push(`--- مرفق وسائط/مستند مرفوع للفحص: ${label} (${file.mimeType}) ---`);
    }
  }

  return { textSummary: textParts.join("\n\n"), mediaBlocks };
}

function cleanTextForSpeech(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, " يوجد مقطع برمجي في التقرير المكتوب. ")
    .replace(/[*_`#>~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2000);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, configured: Boolean(ai) });
  });

  app.post("/api/chat", async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error:
          "مفتاح GEMINI_API_KEY غير مضبوط على الخادم. أضفه في لوحة Settings > Secrets لتشغيل الوكيل.",
      });
      return;
    }

    const { message, history, attachments, memoryContext } = req.body as {
      message?: unknown;
      history?: unknown;
      attachments?: unknown;
      memoryContext?: unknown;
    };

    const userText = typeof message === "string" ? message.trim() : "";
    const attachmentList = Array.isArray(attachments)
      ? (attachments as AttachmentPayload[])
      : [];

    if (!userText && attachmentList.length === 0) {
      res.status(400).json({ error: "أدخل رسالة أو أرفق ملفاً للفحص." });
      return;
    }

    try {
      const historyList = Array.isArray(history)
        ? (history as ChatHistoryTurn[])
            .filter(
              (h) =>
                h &&
                (h.role === "user" || h.role === "assistant") &&
                typeof h.text === "string"
            )
            .slice(-10)
        : [];

      const historyBlock =
        historyList.length > 0
          ? "سياق المحادثة السابقة:\n" +
            historyList
              .map(
                (h) =>
                  `${h.role === "user" ? "المستخدم" : "Cyber Sentinel"}: ${h.text.slice(0, 1500)}`
              )
              .join("\n")
          : "";

      const memoryBlock =
        typeof memoryContext === "string" && memoryContext.trim()
          ? `ذاكرة الوكيل الأمنية:\n${memoryContext.slice(0, 2000)}`
          : "";

      const { textSummary, mediaBlocks } =
        buildAttachmentContext(attachmentList);

      const promptSections = [
        memoryBlock,
        historyBlock,
        textSummary ? `الملفات والمجلدات المرفقة:\n${textSummary}` : "",
        `طلب المستخدم الحالي:\n${userText || "افحص الملفات المرفقة أمنياً واكشف أي تهديدات أو ثغرات أو تسريب بيانات."}`,
      ].filter(Boolean);

      const combinedPrompt = promptSections.join("\n\n");

      const input =
        mediaBlocks.length > 0
          ? [...mediaBlocks, { type: "text" as const, text: combinedPrompt }]
          : combinedPrompt;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input,
        system_instruction: CYBER_SENTINEL_SYSTEM_PROMPT,
        store: false,
      });

      const reply =
        interaction.output_text?.trim() ||
        "تم استلام الطلب ولكن لم يصل نص من النموذج. حاول مرة أخرى.";

      res.json({ reply });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    if (!ai) {
      res.status(503).json({
        error:
          "مفتاح GEMINI_API_KEY غير مضبوط على الخادم. أضفه في لوحة Settings > Secrets لتشغيل الفحص العميق.",
      });
      return;
    }

    const { attachments, localFindingsSummary, userNotes } = req.body as {
      attachments?: unknown;
      localFindingsSummary?: unknown;
      userNotes?: unknown;
    };

    const attachmentList = Array.isArray(attachments)
      ? (attachments as AttachmentPayload[])
      : [];

    if (attachmentList.length === 0) {
      res.status(400).json({ error: "يرجى إرفاق ملف أو مجلد واحد على الأقل." });
      return;
    }

    try {
      const { textSummary, mediaBlocks } =
        buildAttachmentContext(attachmentList);
      const localSummary =
        typeof localFindingsSummary === "string"
          ? localFindingsSummary.slice(0, 8000)
          : "";
      const notes =
        typeof userNotes === "string" ? userNotes.trim().slice(0, 1000) : "";

      const auditPrompt = `قم بإجراء تدقيق أمني سيبراني شامل (Multi-Agent Security Audit) على الملفات/المجلدات المرفقة التالية.

${notes ? `ملاحظات المستخدم: ${notes}\n` : ""}
${localSummary ? `نتائج الفحص الساكن المبدئي:\n${localSummary}\n` : ""}

المحتوى المرفق:
${textSummary || "(ملفات وسائط/مستندات مرفقة أعلاه)"}

المطلوب محاكاة مجلس الوكلاء الثلاثة (Code Auditor، Leak & Exfiltration Hunter، Threat & MITRE Analyst) عبر حلقة ReAct، وإرجاع تقرير JSON دقيق بالعربية وفق المخطط المطلوب.`;

      const input =
        mediaBlocks.length > 0
          ? [...mediaBlocks, { type: "text" as const, text: auditPrompt }]
          : auditPrompt;

      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        input,
        system_instruction: CYBER_SENTINEL_SYSTEM_PROMPT,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              overallVerdict: {
                type: "string",
                enum: ["safe", "warning", "critical"],
              },
              riskScore: {
                type: "integer",
                description: "0 to 100 risk score where 100 is highest risk",
              },
              executiveSummary: { type: "string" },
              spokenSummary: {
                type: "string",
                description: "Short natural Arabic summary suitable for speech output",
              },
              consensusVotes: {
                type: "object",
                properties: {
                  codeAuditor: {
                    type: "object",
                    properties: {
                      score: { type: "integer" },
                      verdict: { type: "string" },
                    },
                    required: ["score", "verdict"],
                  },
                  leakHunter: {
                    type: "object",
                    properties: {
                      score: { type: "integer" },
                      verdict: { type: "string" },
                    },
                    required: ["score", "verdict"],
                  },
                  threatAnalyst: {
                    type: "object",
                    properties: {
                      score: { type: "integer" },
                      verdict: { type: "string" },
                    },
                    required: ["score", "verdict"],
                  },
                },
                required: ["codeAuditor", "leakHunter", "threatAnalyst"],
              },
              reactTrace: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    phase: { type: "string" },
                    detail: { type: "string" },
                  },
                  required: ["phase", "detail"],
                },
              },
              findings: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    severity: {
                      type: "string",
                      enum: ["critical", "high", "medium", "low"],
                    },
                    filePath: { type: "string" },
                    mitreTactic: { type: "string" },
                    description: { type: "string" },
                    remediation: { type: "string" },
                  },
                  required: [
                    "title",
                    "severity",
                    "filePath",
                    "mitreTactic",
                    "description",
                    "remediation",
                  ],
                },
              },
              hardeningRules: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: [
              "overallVerdict",
              "riskScore",
              "executiveSummary",
              "spokenSummary",
              "consensusVotes",
              "reactTrace",
              "findings",
              "hardeningRules",
            ],
          },
        },
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: "لم يرجع المحرك تقريراً قابلاً للقراءة." });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json({ report: parsed });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/tts", async (req, res) => {
    if (!audioAi) {
      res.status(503).json({
        error:
          "مفتاح GEMINI_API_KEY غير مضبوط على الخادم. أضفه لتفعيل التحدث الصوتي.",
      });
      return;
    }

    const { text } = req.body as { text?: unknown };
    const cleanText =
      typeof text === "string" ? cleanTextForSpeech(text) : "";

    if (!cleanText) {
      res.status(400).json({ error: "لا يوجد نص لتحويله إلى صوت." });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: cleanText,
            annotations: [
              {
                type: "speech_metadata",
                style: "Clear, calm, authoritative cybersecurity advisor",
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [{ voice: "Kore" }],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({ error: "لم يتم توليد ملف صوتي من النموذج." });
        return;
      }

      res.json({
        audioBase64: audio.data,
        mimeType: audio.mime_type || "audio/wav",
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post("/api/transcribe", async (req, res) => {
    if (!audioAi) {
      res.status(503).json({
        error:
          "مفتاح GEMINI_API_KEY غير مضبوط على الخادم. أضفه لتفعيل الإملاء الصوتي.",
      });
      return;
    }

    const { audioBase64, mimeType } = req.body as {
      audioBase64?: unknown;
      mimeType?: unknown;
    };

    const normalizedMime =
      typeof mimeType === "string" ? mimeType.split(";")[0].trim() : "";

    if (
      typeof audioBase64 !== "string" ||
      !audioBase64 ||
      !ALLOWED_AUDIO_MIMES.has(normalizedMime)
    ) {
      res.status(400).json({ error: "بيانات الصوت أو نوع الملف غير مدعوم." });
      return;
    }

    try {
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.5-transcribe",
        input: [
          {
            type: "audio",
            data: audioBase64,
            mime_type: normalizedMime,
          },
          {
            type: "text",
            text: "Transcribe this spoken Arabic or English audio accurately. Return only the transcribed text.",
          },
        ],
        store: false,
      });

      res.json({ transcript: interaction.output_text?.trim() || "" });
    } catch (err) {
      const mapped = mapGeminiError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cyber Sentinel server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
