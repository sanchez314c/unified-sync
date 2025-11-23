import React from "react";
import { SyncTool } from "../types";
import titleBarIcon from "../icon-titlebar.png";

interface TitleBarProps {
  tool: SyncTool;
  isSyncing: boolean;
  isPaused: boolean;
  onOpenAbout: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({ tool, isSyncing, isPaused, onOpenAbout }) => {
  return (
    <div className="title-bar">
      <img src={titleBarIcon} className="title-bar-app-icon" alt="" draggable={false} />
      <span className="title-bar-app-name">UnifiedSync</span>
      <span className="title-bar-tagline">rclone &amp; rsync GUI</span>
      <div className="title-bar-spacer" />

      {/* Sync status pill */}
      <div className="title-bar-status-pill">
        <div
          className="title-bar-status-dot"
          style={{
            background: isSyncing
              ? isPaused
                ? "var(--warning)"
                : "var(--accent-teal)"
              : "var(--success)",
            boxShadow: isSyncing
              ? isPaused
                ? "0 0 8px var(--warning)"
                : "0 0 8px var(--accent-teal)"
              : "0 0 8px var(--success)",
          }}
        />
        <span
          style={{
            color: isSyncing
              ? isPaused
                ? "var(--warning)"
                : "var(--accent-teal)"
              : "var(--text-muted)",
            fontSize: "12px",
          }}
        >
          {isSyncing ? (isPaused ? "Paused" : "Syncing") : tool}
        </span>
      </div>

      <div className="title-bar-controls">
        {/* Flat action icons group — About (ⓘ) and Settings (⚙), gap: 2px, margin-right: 10px */}
        <div className="title-bar-actions">
          <button className="title-bar-action" id="about-btn" title="About" onClick={onOpenAbout}>
            {/* Info / About icon */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </button>
          {/* Settings gear — flat icon, no circle background */}
          <button className="title-bar-action" id="settings-btn" title="Settings">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>

        {/* Circular window controls group — Min/Max/Close, gap: 6px */}
        <div className="title-bar-window-controls">
          <button
            className="window-ctrl-btn"
            onClick={() => window.electronAPI?.minimizeWindow()}
            title="Minimize"
          >
            &#x2500;
          </button>
          <button
            className="window-ctrl-btn"
            onClick={() => window.electronAPI?.maximizeWindow()}
            title="Maximize"
          >
            &#x25A1;
          </button>
          <button
            className="window-ctrl-btn window-close-btn"
            onClick={() => {
              if (window.electronAPI?.closeWindow) window.electronAPI.closeWindow();
              else window.close();
            }}
            title="Close"
          >
            &#x2715;
          </button>
        </div>
      </div>
    </div>
  );
};
