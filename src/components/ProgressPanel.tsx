import React from "react";
import { File, Clock, Activity, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { SyncProgress } from "../types";
import { formatBytes, formatSpeed, formatTime } from "../utils/progressParser";

interface ProgressPanelProps {
  progress: SyncProgress | null;
  isSyncing: boolean;
  isPaused: boolean;
}

export const ProgressPanel: React.FC<ProgressPanelProps> = ({ progress, isSyncing, isPaused }) => {
  const isComplete = progress?.type === "complete";
  const isError = progress?.type === "error";
  const isCancelled = progress?.type === "cancelled";

  const getProgressBarStyle = (): React.CSSProperties => {
    if (isComplete) return { background: "linear-gradient(135deg, var(--success), var(--accent-teal))" };
    if (isError) return { background: "linear-gradient(135deg, var(--error), var(--accent-teal-hover))" };
    if (isCancelled) return { background: "linear-gradient(135deg, var(--warning), var(--accent-teal-hover))" };
    return { background: "var(--gradient-primary)" };
  };

  const getPercentColor = (): string => {
    if (isComplete) return "var(--success)";
    if (isError) return "var(--error)";
    if (isCancelled) return "var(--warning)";
    return "var(--accent-teal)";
  };

  return (
    <div className="glass-card-hero" style={{ padding: "24px" }}>
      <h2 className="card-section-title">
        <Activity className="w-5 h-5" style={{ color: "var(--accent-teal)" }} />
        Sync Progress
      </h2>

      {isSyncing || progress ? (
        <div className="space-y-4">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span style={{ color: "var(--text-muted)" }}>
                {isComplete ? "Complete" : isPaused ? "Paused" : "Progress"}
              </span>
              <span className="font-medium" style={{ color: getPercentColor() }}>
                {Math.round(progress?.percentage || 0)}%
              </span>
            </div>
            <div
              className="w-full h-3 overflow-hidden"
              style={{
                background: "var(--border-subtle)",
                borderRadius: "var(--radius-full)",
              }}
            >
              <div
                className="h-full transition-all relative overflow-hidden"
                style={{
                  ...getProgressBarStyle(),
                  width: `${progress?.percentage || 0}%`,
                  borderRadius: "var(--radius-full)",
                  boxShadow: "0 0 12px var(--accent-teal-glow)",
                }}
              >
                {isSyncing && !isPaused && (
                  <div
                    className="absolute inset-0 animate-pulse"
                    style={{ background: "var(--glass-highlight-strong)" }}
                  ></div>
                )}
              </div>
            </div>
          </div>

          {/* Status Message */}
          {isComplete && (
            <div
              className="flex items-center gap-2 p-3"
              style={{
                background: "var(--status-success-bg)",
                border: "1px solid var(--status-success-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <CheckCircle className="w-4 h-4" style={{ color: "var(--success)" }} />
              <span className="text-sm" style={{ color: "var(--success)" }}>
                Sync completed successfully!
              </span>
            </div>
          )}

          {isError && (
            <div
              className="flex items-center gap-2 p-3"
              style={{
                background: "var(--status-error-bg)",
                border: "1px solid var(--status-error-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <XCircle className="w-4 h-4" style={{ color: "var(--error)" }} />
              <span className="text-sm" style={{ color: "var(--error)" }}>
                Sync failed with errors
              </span>
            </div>
          )}

          {isCancelled && (
            <div
              className="flex items-center gap-2 p-3"
              style={{
                background: "var(--status-warning-bg)",
                border: "1px solid var(--status-warning-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <AlertTriangle className="w-4 h-4" style={{ color: "var(--warning)" }} />
              <span className="text-sm" style={{ color: "var(--warning)" }}>
                Sync was cancelled
              </span>
            </div>
          )}

          {/* Current File */}
          {progress?.currentFile && isSyncing && (
            <div
              className="flex items-center gap-2 p-3"
              style={{
                background: "var(--glass-bg)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--glass-border)",
              }}
            >
              <File className="w-4 h-4 flex-shrink-0" style={{ color: "var(--accent-teal)" }} />
              <span className="text-sm truncate flex-1" style={{ color: "var(--text-secondary)" }}>
                {progress.currentFile}
              </span>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <div
                className="flex items-center gap-2 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                <Activity className="w-4 h-4" />
                Files
              </div>
              <div className="font-medium" style={{ color: "var(--text-primary)" }}>
                {(progress?.filesTransferred || 0).toLocaleString()}
                {progress?.totalFiles ? ` / ${progress.totalFiles.toLocaleString()}` : ""}
              </div>
            </div>

            <div className="space-y-1">
              <div
                className="flex items-center gap-2 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                <Clock className="w-4 h-4" />
                Speed
              </div>
              <div className="font-medium" style={{ color: "var(--text-primary)" }}>
                {formatSpeed(progress?.speed || 0)}
              </div>
            </div>

            <div className="space-y-1">
              <div
                className="flex items-center gap-2 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                <Clock className="w-4 h-4" />
                Time Remaining
              </div>
              <div className="font-medium" style={{ color: "var(--text-primary)" }}>
                {progress?.eta ? formatTime(progress.eta) : "--"}
              </div>
            </div>

            <div className="space-y-1">
              <div
                className="flex items-center gap-2 text-sm"
                style={{ color: "var(--text-muted)" }}
              >
                Data Transferred
              </div>
              <div className="font-medium" style={{ color: "var(--text-primary)" }}>
                {formatBytes(progress?.bytesTransferred || 0)}
                {progress?.totalBytes ? ` / ${formatBytes(progress.totalBytes)}` : ""}
              </div>
            </div>
          </div>

          {/* Errors */}
          {(progress?.errors || 0) > 0 && (
            <div
              className="flex items-center gap-2 p-3"
              style={{
                background: "var(--status-error-bg)",
                border: "1px solid var(--status-error-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <AlertTriangle className="w-4 h-4" style={{ color: "var(--error)" }} />
              <span className="text-sm" style={{ color: "var(--error)" }}>
                {progress?.errors} error{progress?.errors !== 1 ? "s" : ""} encountered
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-8">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{
              background: "var(--glass-bg-medium)",
              border: "1px solid var(--glass-border)",
            }}
          >
            <CheckCircle className="w-8 h-8" style={{ color: "var(--text-dim)" }} />
          </div>
          <p style={{ color: "var(--text-muted)" }}>Ready to start syncing</p>
          <p className="text-sm mt-1" style={{ color: "var(--text-dim)" }}>
            Select source and destination folders
          </p>
        </div>
      )}
    </div>
  );
};
