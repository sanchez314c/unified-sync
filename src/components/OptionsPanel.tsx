import React, { useState } from "react";
import { Settings, Zap, Filter } from "lucide-react";
import { SyncOptions, SyncTool } from "../types";

interface OptionsPanelProps {
  tool: SyncTool;
  options: SyncOptions;
  onOptionsChange: (options: SyncOptions) => void;
  disabled: boolean;
}

type TabId = "basic" | "performance" | "filters";

export const OptionsPanel: React.FC<OptionsPanelProps> = ({
  tool,
  options,
  onOptionsChange,
  disabled,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>("basic");

  const handleChange = <K extends keyof SyncOptions>(key: K, value: SyncOptions[K]) => {
    onOptionsChange({ ...options, [key]: value });
  };

  const tabs = [
    { id: "basic" as TabId, label: "Basic", icon: Settings },
    { id: "performance" as TabId, label: "Performance", icon: Zap },
    { id: "filters" as TabId, label: "Filters", icon: Filter },
  ];

  return (
    <div className="glass-card" style={{ padding: "24px" }}>
      <h2 className="card-section-title">
        <Settings className="w-5 h-5" style={{ color: "var(--accent-teal)" }} />
        {tool === "rclone" ? "rclone" : "rsync"} Options
      </h2>

      {/* Tabs */}
      <div
        className="flex gap-1 mb-4 p-1"
        style={{
          background: "var(--bg-void)",
          borderRadius: "var(--radius-md)",
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 text-sm transition-all"
            style={{
              borderRadius: "var(--radius-sm)",
              background: activeTab === tab.id ? "var(--gradient-button)" : "transparent",
              color: activeTab === tab.id ? "var(--text-inverse)" : "var(--text-muted)",
              border: "none",
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? 600 : 400,
            }}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="options-tab-content">
        {activeTab === "basic" &&
          (tool === "rclone" ? (
            <RcloneBasicOptions options={options} onChange={handleChange} disabled={disabled} />
          ) : (
            <RsyncBasicOptions options={options} onChange={handleChange} disabled={disabled} />
          ))}

        {activeTab === "performance" &&
          (tool === "rclone" ? (
            <RclonePerformanceOptions
              options={options}
              onChange={handleChange}
              disabled={disabled}
            />
          ) : (
            <RsyncPerformanceOptions
              options={options}
              onChange={handleChange}
              disabled={disabled}
            />
          ))}

        {activeTab === "filters" && (
          <FilterOptions options={options} onChange={handleChange} disabled={disabled} />
        )}
      </div>
    </div>
  );
};

// Checkbox component — glass mini-card style
const OptionCheckbox: React.FC<{
  label: string;
  flag: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
}> = ({ label, flag, description, checked, onChange, disabled }) => (
  <label
    className="option-item"
    style={{
      opacity: disabled ? 0.5 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
    }}
  >
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      disabled={disabled}
    />
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-primary)" }}>
          {label}
        </span>
        <code
          style={{
            fontSize: "11px",
            padding: "1px 6px",
            color: "var(--text-dim)",
            background: "var(--bg-void)",
            borderRadius: "var(--radius-xs)",
            fontFamily: "monospace",
          }}
        >
          {flag}
        </code>
      </div>
      <p style={{ fontSize: "12px", marginTop: "2px", color: "var(--text-muted)" }}>
        {description}
      </p>
    </div>
  </label>
);

// Value input component — glass mini-card style
const OptionInput: React.FC<{
  label: string;
  flag: string;
  description: string;
  value: string | number;
  onChange: (value: string) => void;
  disabled: boolean;
  type?: "text" | "number";
  placeholder?: string;
}> = ({ label, flag, description, value, onChange, disabled, type = "text", placeholder }) => (
  <div className="option-item option-input-item">
    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
      <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>
        {label}
      </label>
      <code
        style={{
          fontSize: "11px",
          padding: "1px 6px",
          color: "var(--text-dim)",
          background: "var(--bg-void)",
          borderRadius: "var(--radius-xs)",
          fontFamily: "monospace",
        }}
      >
        {flag}
      </code>
    </div>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder={placeholder}
      style={{
        width: "100%",
        padding: "8px 12px",
        fontSize: "13px",
        background: "var(--bg-input)",
        border: "1px solid var(--border-input)",
        borderRadius: "var(--radius-input)",
        color: "var(--text-primary)",
      }}
    />
    <p style={{ fontSize: "11px", marginTop: "4px", color: "var(--text-dim)" }}>{description}</p>
  </div>
);

// rclone Basic Options
const RcloneBasicOptions: React.FC<{
  options: SyncOptions;
  onChange: <K extends keyof SyncOptions>(key: K, value: SyncOptions[K]) => void;
  disabled: boolean;
}> = ({ options, onChange, disabled }) => (
  <>
    <OptionCheckbox
      label="Progress"
      flag="--progress"
      description="Show real-time progress during transfer"
      checked={options.progress}
      onChange={(v) => onChange("progress", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Statistics"
      flag="--stats"
      description="Show transfer statistics every second"
      checked={options.stats || false}
      onChange={(v) => onChange("stats", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Dry Run"
      flag="--dry-run"
      description="Show what would be transferred without doing it"
      checked={options.dryRun}
      onChange={(v) => onChange("dryRun", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Verbose"
      flag="--verbose"
      description="Show verbose output including file names"
      checked={options.verbose}
      onChange={(v) => onChange("verbose", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Update Only"
      flag="--update"
      description="Skip files that are newer on destination"
      checked={options.update || false}
      onChange={(v) => onChange("update", v)}
      disabled={disabled}
    />
  </>
);

// rsync Basic Options
const RsyncBasicOptions: React.FC<{
  options: SyncOptions;
  onChange: <K extends keyof SyncOptions>(key: K, value: SyncOptions[K]) => void;
  disabled: boolean;
}> = ({ options, onChange, disabled }) => (
  <>
    <OptionCheckbox
      label="Archive Mode"
      flag="-a"
      description="Preserve permissions, timestamps, symlinks, etc."
      checked={options.archive || false}
      onChange={(v) => onChange("archive", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Progress"
      flag="--progress"
      description="Show progress bar for each file"
      checked={options.progress}
      onChange={(v) => onChange("progress", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Dry Run"
      flag="-n"
      description="Show what would be transferred"
      checked={options.dryRun}
      onChange={(v) => onChange("dryRun", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Verbose"
      flag="-v"
      description="Increase verbosity"
      checked={options.verbose}
      onChange={(v) => onChange("verbose", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Human Readable"
      flag="-h"
      description="Output numbers in human-readable format"
      checked={options.humanReadable || false}
      onChange={(v) => onChange("humanReadable", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="Delete"
      flag="--delete"
      description="Delete extraneous files from destination"
      checked={options.delete || false}
      onChange={(v) => onChange("delete", v)}
      disabled={disabled}
    />
  </>
);

// rclone Performance Options
const RclonePerformanceOptions: React.FC<{
  options: SyncOptions;
  onChange: <K extends keyof SyncOptions>(key: K, value: SyncOptions[K]) => void;
  disabled: boolean;
}> = ({ options, onChange, disabled }) => (
  <>
    <OptionInput
      label="Transfers"
      flag="--transfers"
      description="Number of file transfers to run in parallel (1-128)"
      value={options.transfers ?? 4}
      onChange={(v) => onChange("transfers", Math.max(1, Math.min(128, parseInt(v) || 4)))}
      disabled={disabled}
      type="number"
      placeholder="4"
    />
    <OptionInput
      label="Checkers"
      flag="--checkers"
      description="Number of checkers to run in parallel (1-256)"
      value={options.checkers ?? 8}
      onChange={(v) => onChange("checkers", Math.max(1, Math.min(256, parseInt(v) || 8)))}
      disabled={disabled}
      type="number"
      placeholder="8"
    />
    <OptionInput
      label="Buffer Size"
      flag="--buffer-size"
      description="Memory buffer size for transfers (e.g., 16M, 64M)"
      value={options.bufferSize || ""}
      onChange={(v) => onChange("bufferSize", v)}
      disabled={disabled}
      placeholder="16M"
    />
    <OptionInput
      label="Timeout"
      flag="--timeout"
      description="IO timeout duration (e.g., 5m, 30s)"
      value={options.timeout || ""}
      onChange={(v) => onChange("timeout", v)}
      disabled={disabled}
      placeholder="5m"
    />
  </>
);

// rsync Performance Options
const RsyncPerformanceOptions: React.FC<{
  options: SyncOptions;
  onChange: <K extends keyof SyncOptions>(key: K, value: SyncOptions[K]) => void;
  disabled: boolean;
}> = ({ options, onChange, disabled }) => (
  <>
    <OptionCheckbox
      label="Compress"
      flag="-z"
      description="Compress file data during transfer"
      checked={options.compress || false}
      onChange={(v) => onChange("compress", v)}
      disabled={disabled}
    />
    {options.compress && (
      <OptionInput
        label="Compression Level"
        flag="--compress-level"
        description="Compression level 1-9 (default: 6)"
        value={options.compressLevel ?? 6}
        onChange={(v) => onChange("compressLevel", Math.max(1, Math.min(9, parseInt(v) || 6)))}
        disabled={disabled}
        type="number"
        placeholder="6"
      />
    )}
    <OptionInput
      label="Bandwidth Limit"
      flag="--bwlimit"
      description="Bandwidth limit in KB/s (empty for unlimited)"
      value={options.bwlimit || ""}
      onChange={(v) => onChange("bwlimit", v)}
      disabled={disabled}
      placeholder="e.g., 1000"
    />
    <OptionCheckbox
      label="Whole File"
      flag="-W"
      description="Copy files whole (no delta-transfer algorithm)"
      checked={options.wholeFile || false}
      onChange={(v) => onChange("wholeFile", v)}
      disabled={disabled}
    />
    <OptionCheckbox
      label="One File System"
      flag="-x"
      description="Don't cross filesystem boundaries"
      checked={options.oneFileSystem || false}
      onChange={(v) => onChange("oneFileSystem", v)}
      disabled={disabled}
    />
  </>
);

// Filter Options (common)
const FilterOptions: React.FC<{
  options: SyncOptions;
  onChange: <K extends keyof SyncOptions>(key: K, value: SyncOptions[K]) => void;
  disabled: boolean;
}> = ({ options, onChange, disabled }) => (
  <>
    <div className="option-item option-input-item">
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
        <label style={{ fontSize: "13px", fontWeight: 500, color: "var(--text-secondary)" }}>
          Exclude Patterns
        </label>
        <code
          style={{
            fontSize: "11px",
            padding: "1px 6px",
            color: "var(--text-dim)",
            background: "var(--bg-void)",
            borderRadius: "var(--radius-xs)",
            fontFamily: "monospace",
          }}
        >
          --exclude
        </code>
      </div>
      <textarea
        value={(options.exclude || []).join("\n")}
        onChange={(e) => onChange("exclude", e.target.value.split("\n").filter(Boolean))}
        disabled={disabled}
        placeholder={"One pattern per line, e.g.:\n*.tmp\n.DS_Store\nnode_modules/"}
        style={{
          width: "100%",
          height: "80px",
          padding: "8px 12px",
          fontSize: "12px",
          fontFamily: "monospace",
          resize: "none",
          background: "var(--bg-input)",
          border: "1px solid var(--border-input)",
          borderRadius: "var(--radius-input)",
          color: "var(--text-primary)",
        }}
      />
      <p style={{ fontSize: "11px", marginTop: "4px", color: "var(--text-dim)" }}>
        Files/folders matching these patterns will be skipped
      </p>
    </div>
    <OptionInput
      label="Max Size"
      flag="--max-size"
      description="Only transfer files smaller than this (e.g., 100M, 1G)"
      value={options.maxSize || ""}
      onChange={(v) => onChange("maxSize", v)}
      disabled={disabled}
      placeholder="e.g., 100M"
    />
    <OptionInput
      label="Min Size"
      flag="--min-size"
      description="Only transfer files larger than this (e.g., 1K, 1M)"
      value={options.minSize || ""}
      onChange={(v) => onChange("minSize", v)}
      disabled={disabled}
      placeholder="e.g., 1K"
    />
  </>
);
