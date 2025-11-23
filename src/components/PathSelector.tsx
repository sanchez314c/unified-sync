import React, { ReactNode } from "react";

interface PathSelectorProps {
  label: string;
  path: string;
  onPathSelect: (path: string) => void;
  placeholder: string;
  icon: ReactNode;
}

export const PathSelector: React.FC<PathSelectorProps> = ({
  label,
  path,
  onPathSelect,
  placeholder,
  icon,
}) => {
  const handleSelectFolder = async () => {
    if (window.electronAPI) {
      const selectedPath = await window.electronAPI.selectFolder();
      if (selectedPath) {
        onPathSelect(selectedPath);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      // Electron extends the File object with a 'path' property
      const electronFile = files[0] as File & { path?: string };
      if (electronFile.path) {
        onPathSelect(electronFile.path);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
        {label}
      </label>
      <div className="flex gap-2">
        <div className="flex-1 relative" onDrop={handleDrop} onDragOver={handleDragOver}>
          <div
            className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"
            style={{ color: "var(--text-dim)" }}
          >
            {icon}
          </div>
          <input
            type="text"
            value={path}
            readOnly
            placeholder={placeholder}
            className="w-full pl-10 pr-3 py-3 cursor-pointer"
            style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-input)",
              borderRadius: "var(--radius-input)",
              color: "var(--text-primary)",
              fontSize: "14px",
              transition: "border-color 150ms ease, box-shadow 150ms ease",
            }}
            onClick={handleSelectFolder}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "var(--border-focus)";
              e.currentTarget.style.boxShadow = "var(--shadow-glow)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "var(--border-input)";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
          {!path && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-sm ml-8" style={{ color: "var(--text-dim)" }}>
                or drag & drop folder
              </span>
            </div>
          )}
        </div>
        <button
          onClick={handleSelectFolder}
          className="btn-glass px-4 py-3 flex items-center gap-2"
        >
          Browse
        </button>
      </div>
      {path && (
        <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
          {path}
        </p>
      )}
    </div>
  );
};
