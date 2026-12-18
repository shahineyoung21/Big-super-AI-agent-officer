import { AlertTriangle, X } from "lucide-react";
import { ChatWorkspace } from "./components/ChatWorkspace";
import { DeviceGuardianPanel } from "./components/DeviceGuardianPanel";
import { MemoryPanel } from "./components/MemoryPanel";
import { ScannerWorkspace } from "./components/ScannerWorkspace";
import { SentinelHeader } from "./components/SentinelHeader";
import { useCyberSentinel } from "./hooks/useCyberSentinel";

export function App() {
  const {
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
    startVoiceRecording,
    stopVoiceRecording,
    clearChat,
    clearMemory,
  } = useCyberSentinel();

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-[#eef0f9]">
      <SentinelHeader activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:pb-10 space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="flex items-center justify-between gap-4 rounded-xl border border-[#ff5a7a]/40 bg-[#ff5a7a]/10 px-4 py-3 text-sm text-[#ff5a7a]"
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="إغلاق التنبيه"
              className="text-[#ff5a7a] hover:opacity-80"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeTab === "chat" && (
          <ChatWorkspace
            messages={messages}
            attachedFiles={attachedFiles}
            isSending={isSending}
            isRecording={isRecording}
            isTranscribing={isTranscribing}
            autoSpeak={autoSpeak}
            speakingMessageId={speakingMessageId}
            loadingSpeechId={loadingSpeechId}
            onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
            onClearChat={clearChat}
            onAttachFiles={attachFiles}
            onRemoveFile={removeAttachedFile}
            onSendMessage={sendChatMessage}
            onSpeakMessage={speakMessage}
            onStartRecording={startVoiceRecording}
            onStopRecording={stopVoiceRecording}
            onOpenScanner={() => setActiveTab("scanner")}
          />
        )}

        {activeTab === "scanner" && (
          <ScannerWorkspace
            attachedFiles={attachedFiles}
            deepReport={deepReport}
            isAnalyzing={isAnalyzing}
            onAttachFiles={attachFiles}
            onRemoveFile={removeAttachedFile}
            onClearAttachments={clearAttachments}
            onRunDeepAudit={runDeepAudit}
            onSpeakSummary={async (text) => {
              await speakMessage(`audit-summary-${Date.now()}`, text);
            }}
            onAskAgentAboutFile={(file) => {
              setActiveTab("chat");
              void sendChatMessage(
                `افحص الملف "${file.relativePath}" بالتفصيل واكشف أي ثغرات أو محاولات تسريب بيانات وكيفية تحصينه.`
              );
            }}
          />
        )}

        {activeTab === "guardian" && (
          <DeviceGuardianPanel
            onEscalateToAgent={(prompt) => {
              setActiveTab("chat");
              void sendChatMessage(prompt);
            }}
          />
        )}

        {activeTab === "memory" && (
          <MemoryPanel memory={memory} onClearMemory={clearMemory} />
        )}
      </main>
    </div>
  );
}

export default App;
