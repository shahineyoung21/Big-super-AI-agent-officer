export type WorkspaceTab = "chat" | "scanner" | "guardian" | "memory";

export type Severity = "critical" | "high" | "medium" | "low";

export interface ScannedFileItem {
  id: string;
  name: string;
  relativePath: string;
  size: number;
  mimeType: string;
  kind: "text" | "media" | "binary";
  content?: string;
  base64Data?: string;
  localFindings: LocalFinding[];
}

export interface LocalFinding {
  id: string;
  ruleId: string;
  title: string;
  severity: Severity;
  filePath: string;
  lineNumber?: number;
  excerpt: string;
  mitreTactic: string;
  recommendation: string;
}

export interface DeepAuditFinding {
  title: string;
  severity: Severity;
  filePath: string;
  mitreTactic: string;
  description: string;
  remediation: string;
}

export interface AgentVote {
  score: number;
  verdict: string;
}

export interface ReactStep {
  phase: string;
  detail: string;
}

export interface DeepAuditReport {
  overallVerdict: "safe" | "warning" | "critical";
  riskScore: number;
  executiveSummary: string;
  spokenSummary: string;
  consensusVotes: {
    codeAuditor: AgentVote;
    leakHunter: AgentVote;
    threatAnalyst: AgentVote;
  };
  reactTrace: ReactStep[];
  findings: DeepAuditFinding[];
  hardeningRules: string[];
}

export interface SentinelMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: number;
  attachedNames?: string[];
  audioBase64?: string;
  audioMimeType?: string;
  isError?: boolean;
}

export interface EpisodicIncident {
  id: string;
  timestamp: string;
  targetSummary: string;
  verdict: "safe" | "warning" | "critical";
  riskScore: number;
  findingsCount: number;
  topMitreTactics: string[];
}

export interface AgentMemoryState {
  totalScans: number;
  threatsBlocked: number;
  episodicIncidents: EpisodicIncident[];
  learnedPatterns: string[];
}
