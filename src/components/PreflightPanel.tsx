import React from "react";
import { CheckCircle, XCircle, AlertTriangle, Shield, Loader } from "lucide-react";
import { PreflightCheck } from "../types";

interface PreflightPanelProps {
  checks: PreflightCheck[];
  loading: boolean;
}

export const PreflightPanel: React.FC<PreflightPanelProps> = ({ checks, loading }) => {
  const getStatusIcon = (status: PreflightCheck["status"]) => {
    switch (status) {
      case "passed":
        return <CheckCircle className="w-4 h-4" style={{ color: "var(--success)" }} />;
      case "failed":
        return <XCircle className="w-4 h-4" style={{ color: "var(--error)" }} />;
      case "warning":
        return <AlertTriangle className="w-4 h-4" style={{ color: "var(--warning)" }} />;
    }
  };

  const getStatusStyles = (status: PreflightCheck["status"]): React.CSSProperties => {
    switch (status) {
      case "passed":
        return {
          background: "rgba(16, 185, 129, 0.08)",
          border: "1px solid rgba(16, 185, 129, 0.2)",
        };
      case "failed":
        return {
          background: "rgba(239, 68, 68, 0.08)",
          border: "1px solid rgba(239, 68, 68, 0.2)",
        };
      case "warning":
        return {
          background: "rgba(245, 158, 11, 0.08)",
          border: "1px solid rgba(245, 158, 11, 0.2)",
        };
    }
  };

  const hasFailures = checks.some((c) => c.status === "failed");

  return (
    <div className="glass-card" style={{ padding: "24px" }}>
      <h2 className="card-section-title">
        <Shield className="w-5 h-5" style={{ color: "var(--accent-teal)" }} />
        Pre-flight Checks
        {loading && (
          <Loader
            className="w-4 h-4 animate-spin"
            style={{ color: "var(--accent-teal)", marginLeft: "auto" }}
          />
        )}
      </h2>

      {checks.length === 0 && !loading ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Select source and destination to run safety checks
        </p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {checks.map((check, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                flexDirection: "column",
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                position: "relative",
                overflow: "hidden",
                ...getStatusStyles(check.status),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                {getStatusIcon(check.status)}
                <span style={{ fontWeight: 500, fontSize: "13px", color: "var(--text-primary)" }}>
                  {check.name}
                </span>
              </div>
              <p
                style={{
                  fontSize: "12px",
                  marginTop: "4px",
                  marginLeft: "22px",
                  color: "var(--text-muted)",
                }}
              >
                {check.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {hasFailures && (
        <div
          className="mt-4 p-3"
          style={{
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.25)",
            borderRadius: "var(--radius-sm)",
          }}
        >
          <p className="text-sm font-medium" style={{ color: "var(--error)" }}>
            Cannot start sync: one or more critical checks failed
          </p>
        </div>
      )}
    </div>
  );
};
