export type UserRole = "user" | "admin";
export type UserPlan = "Free" | "Pro";
export type ConversionStatus = "pending" | "processing" | "completed" | "failed";
export type ToolCategory =
  | "document"
  | "image"
  | "audio"
  | "video"
  | "archive"
  | "ebook"
  | "utility"
  | "compressor";

export type EngineSupport = "native" | "ffmpeg" | "partial";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  plan: UserPlan;
  totalConversions: number;
  storageUsedBytes: number;
  defaultQuality: number;
  favoriteTools: string[];
  createdAt: string;
  lastLoginAt?: string;
}

export interface ConversionRecord {
  id: string;
  userId: string;
  isGuest: boolean;
  originalName: string;
  originalSize: number;
  outputFileName: string;
  outputSize: number;
  fromFormat: string;
  toFormat: string;
  tool?: string;
  engine: string;
  durationMs: number;
  status: ConversionStatus;
  errorMessage?: string;
  storedFileName: string;
  downloadUrl: string;
  mimeType: string;
  createdAt: string;
  expiresAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  action:
    | "auth.register"
    | "auth.login"
    | "auth.logout"
    | "profile.update"
    | "auth.password_change"
    | "conversion.completed"
    | "conversion.failed"
    | "history.delete"
    | "history.clear"
    | "share.create"
    | "admin.cleanup"
    | "contact.inquiry";
  details: string;
  createdAt: string;
}

export interface ShareLinkRecord {
  token: string;
  storedFileName: string;
  displayFileName: string;
  fileSizeBytes: number;
  mimeType: string;
  createdBy: string;
  downloads: number;
  maxDownloads: number;
  createdAt: string;
  expiresAt: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  desc: string;
  category: ToolCategory;
  from?: string;
  to?: string;
  tool?: string;
  engine: EngineSupport;
  engineLabel: string;
  popular?: boolean;
}

export interface SystemHealth {
  status: "ok" | "degraded";
  dbDriver: "mongodb" | "local-json";
  dbConnected: boolean;
  ffmpegAvailable: boolean;
  nodeVersion: string;
  uptimeSeconds: number;
  maxUploadSizeMb: number;
  fileTtlHours: number;
  tempFilesCount: number;
  tempDiskBytes: number;
  totalUsers: number;
  totalConversions: number;
  timestamp: string;
}

export interface AdminStats {
  totalConversions: number;
  guestConversions: number;
  completedConversions: number;
  failedConversions: number;
  totalUsers: number;
  adminUsers: number;
  totalBytesProcessed: number;
  totalBytesSaved: number;
  avgDurationMs: number;
  tempFilesCount: number;
  tempDiskBytes: number;
  dbDriver: "mongodb" | "local-json";
  ffmpegAvailable: boolean;
  formatStats: { name: string; value: number }[];
  categoryStats: { name: string; value: number }[];
  dailyTrends: { date: string; conversions: number }[];
  recentConversions: ConversionRecord[];
  recentLogs: AuditLogRecord[];
}
