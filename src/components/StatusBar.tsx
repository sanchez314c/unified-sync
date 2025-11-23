import React from "react";
import { SyncTool } from "../types";

interface StatusBarProps {
  sourcePath: string;
  destinationPath: string;
  tool: SyncTool;
  isSyncing: boolean;
  isPaused: boolean;
  itemCount: number;
}

export const StatusBar: React.FC<StatusBarProps> = ({ isSyncing, isPaused, itemCount }) => {
  const getStatusText = (): string => {
    if (isSyncing) return isPaused ? "Status: Paused" : "Status: Syncing";
    return "Status: Ready";
  };

  const isOnline = !isSyncing || !isPaused;

  return (
    <div className="status-bar">
      <div className="status-left">
        <div
          className={`status-indicator${!isOnline ? " offline" : ""}`}
          style={
            isSyncing && !isPaused
              ? {
                  background: "var(--accent-teal)",
                  boxShadow: "0 0 8px var(--accent-teal)",
                }
              : isSyncing && isPaused
                ? {
                    background: "var(--warning)",
                    boxShadow: "0 0 8px var(--warning)",
                  }
                : undefined
          }
        />
        <span>{getStatusText()}</span>
        <span style={{ color: "var(--text-dim)" }}>|</span>
        <span>
          {itemCount} file{itemCount !== 1 ? "s" : ""}
        </span>
      </div>
      <div className="status-right">
        <span className="app-version">v1.0.0</span>
      </div>
    </div>
  );
};
