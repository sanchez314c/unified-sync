import React from "react";
import { Terminal, Cloud } from "lucide-react";
import { SyncTool } from "../types";

interface ToolSelectorProps {
  selectedTool: SyncTool;
  onToolChange: (tool: SyncTool) => void;
  rcloneAvailable: boolean;
  rsyncAvailable: boolean;
  disabled: boolean;
}

export const ToolSelector: React.FC<ToolSelectorProps> = ({
  selectedTool,
  onToolChange,
  rcloneAvailable,
  rsyncAvailable,
  disabled,
}) => {
  const tools = [
    {
      id: "rsync" as SyncTool,
      name: "rsync",
      description: "Local & network sync",
      icon: Terminal,
      available: rsyncAvailable,
    },
    {
      id: "rclone" as SyncTool,
      name: "rclone",
      description: "Cloud & local sync",
      icon: Cloud,
      available: rcloneAvailable,
    },
  ];

  return (
    <div className="glass-card" style={{ padding: "24px" }}>
      <h2 className="card-section-title">
        <Terminal className="w-5 h-5" style={{ color: "var(--accent-teal)" }} />
        Sync Tool
      </h2>

      <div className="grid grid-cols-2 gap-3">
        {tools.map((tool) => {
          const isSelected = selectedTool === tool.id;
          const isDisabled = disabled || !tool.available;

          return (
            <button
              key={tool.id}
              onClick={() => tool.available && onToolChange(tool.id)}
              disabled={isDisabled}
              className="p-4 text-left transition-all"
              style={{
                borderRadius: "var(--radius-card)",
                border: isSelected
                  ? "2px solid var(--accent-teal)"
                  : "2px solid var(--border-subtle)",
                background: isSelected ? "var(--accent-teal-dim)" : "var(--glass-bg)",
                opacity: isDisabled ? 0.5 : 1,
                cursor: isDisabled ? "not-allowed" : "pointer",
                boxShadow: isSelected ? "var(--shadow-glow)" : "none",
              }}
            >
              <div className="flex items-center gap-3">
                <tool.icon
                  className="w-6 h-6"
                  style={{ color: isSelected ? "var(--accent-teal)" : "var(--text-muted)" }}
                />
                <div>
                  <div className="font-medium" style={{ color: "var(--text-primary)" }}>
                    {tool.name}
                  </div>
                  <div className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {tool.description}
                  </div>
                  {!tool.available && (
                    <div className="text-xs mt-1" style={{ color: "var(--error)" }}>
                      Not installed
                    </div>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
