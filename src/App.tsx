import { useState, useEffect, useCallback } from "react";
import { FolderOpen, FolderInput, Play, Pause, Square } from "lucide-react";
import { TitleBar } from "./components/TitleBar";
import { AboutModal } from "./components/AboutModal";
import { PathSelector } from "./components/PathSelector";
import { ToolSelector } from "./components/ToolSelector";
import { OptionsPanel } from "./components/OptionsPanel";
import { ProgressPanel } from "./components/ProgressPanel";
import { PreflightPanel } from "./components/PreflightPanel";
import { StatusBar } from "./components/StatusBar";
import { SyncOptions, SyncProgress, SyncTool, PreflightCheck } from "./types";

const defaultOptions: SyncOptions = {
  tool: "rsync",
  progress: true,
  verbose: false,
  dryRun: false,
  // rsync defaults
  archive: true,
  humanReadable: true,
  // rclone defaults
  transfers: 4,
  checkers: 8,
  bufferSize: "16M",
  timeout: "5m",
  stats: true,
};

function App() {
  const [sourcePath, setSourcePath] = useState("");
  const [destinationPath, setDestinationPath] = useState("");
  const [options, setOptions] = useState<SyncOptions>(defaultOptions);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState<SyncProgress | null>(null);
  const [preflightChecks, setPreflightChecks] = useState<PreflightCheck[]>([]);
  const [preflightLoading, setPreflightLoading] = useState(false);
  const [rcloneAvailable, setRcloneAvailable] = useState(false);
  const [rsyncAvailable, setRsyncAvailable] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Check tool availability on mount
  useEffect(() => {
    const checkTools = async () => {
      if (window.electronAPI) {
        const [rclone, rsync] = await Promise.all([
          window.electronAPI.checkToolInstalled("rclone"),
          window.electronAPI.checkToolInstalled("rsync"),
        ]);
        setRcloneAvailable(rclone);
        setRsyncAvailable(rsync);

        // Auto-select available tool
        if (!rsync && rclone) {
          setOptions((prev) => ({ ...prev, tool: "rclone" }));
        }
      }
    };
    checkTools();
  }, []);

  // Run pre-flight checks when paths change (debounced to avoid rapid filesystem ops)
  useEffect(() => {
    if (!sourcePath || !destinationPath || !window.electronAPI) {
      setPreflightChecks([]);
      return;
    }

    setPreflightLoading(true);
    const timer = setTimeout(async () => {
      try {
        const checks = await window.electronAPI.runPreflightChecks(
          sourcePath,
          destinationPath,
          options.tool,
        );
        setPreflightChecks(checks);
      } catch (error) {
        console.error("Preflight checks failed:", error);
      } finally {
        setPreflightLoading(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      setPreflightLoading(false);
    };
  }, [sourcePath, destinationPath, options.tool]);

  // Listen for progress updates
  useEffect(() => {
    if (!window.electronAPI) return;

    const unsubscribe = window.electronAPI.onSyncProgress((progressData) => {
      setProgress(progressData);

      if (
        progressData.type === "complete" ||
        progressData.type === "error" ||
        progressData.type === "cancelled"
      ) {
        setIsSyncing(false);
        setIsPaused(false);
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleToolChange = useCallback((tool: SyncTool) => {
    setOptions((prev) => ({ ...prev, tool }));
  }, []);

  const handleStartSync = async () => {
    if (!sourcePath || !destinationPath) return;

    const hasFailures = preflightChecks.some((c) => c.status === "failed");
    if (hasFailures) return;

    setIsSyncing(true);
    setIsPaused(false);
    setProgress(null);

    try {
      await window.electronAPI.startSync({
        source: sourcePath,
        destination: destinationPath,
        options,
      });
    } catch (error) {
      console.error("Sync failed:", error);
      setIsSyncing(false);
    }
  };

  const handlePauseResume = async () => {
    if (isPaused) {
      await window.electronAPI.resumeSync();
      setIsPaused(false);
    } else {
      await window.electronAPI.pauseSync();
      setIsPaused(true);
    }
  };

  const handleCancel = async () => {
    await window.electronAPI.cancelSync();
    setIsSyncing(false);
    setIsPaused(false);
  };

  const canStart =
    sourcePath &&
    destinationPath &&
    !isSyncing &&
    !preflightChecks.some((c) => c.status === "failed");

  // Count items for status bar
  const getItemCount = (): number => {
    if (progress?.filesTransferred) return progress.filesTransferred;
    if (progress?.totalFiles) return progress.totalFiles;
    return 0;
  };

  return (
    <div className="app-container">
      {/* Drag Handle */}
      <div className="drag-handle" />

      {/* Canonical Title Bar */}
      <TitleBar
        tool={options.tool}
        isSyncing={isSyncing}
        isPaused={isPaused}
        onOpenAbout={() => setAboutOpen(true)}
      />

      {/* App Body */}
      <div className="app-body">
        {/* Left Panel - Main Controls */}
        <div className="main-content">
          <div className="content-scroll">
            {/* Tool Selector */}
            <ToolSelector
              selectedTool={options.tool}
              onToolChange={handleToolChange}
              rcloneAvailable={rcloneAvailable}
              rsyncAvailable={rsyncAvailable}
              disabled={isSyncing}
            />

            {/* Path Selection */}
            <div className="glass-card-hero" style={{ padding: "24px" }}>
              <h2 className="card-section-title">
                <FolderOpen className="w-5 h-5" style={{ color: "var(--accent-teal)" }} />
                Path Selection
              </h2>
              <div className="space-y-4">
                <PathSelector
                  label="Source"
                  path={sourcePath}
                  onPathSelect={setSourcePath}
                  placeholder="Select source folder"
                  icon={<FolderOpen className="w-4 h-4" />}
                />
                <PathSelector
                  label="Destination"
                  path={destinationPath}
                  onPathSelect={setDestinationPath}
                  placeholder="Select destination folder"
                  icon={<FolderInput className="w-4 h-4" />}
                />
              </div>
            </div>

            {/* Pre-flight Checks */}
            <PreflightPanel checks={preflightChecks} loading={preflightLoading} />

            {/* Progress Panel */}
            <ProgressPanel progress={progress} isSyncing={isSyncing} isPaused={isPaused} />

            {/* Action Buttons */}
            <div className="action-buttons">
              {!isSyncing ? (
                <button
                  onClick={handleStartSync}
                  disabled={!canStart}
                  className="action-btn action-btn-primary"
                  style={{
                    background: canStart ? "var(--gradient-button)" : "var(--bg-tertiary)",
                    color: canStart ? "var(--text-inverse)" : "var(--text-dim)",
                    border: canStart ? "none" : "1px solid var(--border-subtle)",
                    cursor: canStart ? "pointer" : "not-allowed",
                    boxShadow: canStart ? "var(--shadow-md)" : "none",
                  }}
                  onMouseEnter={(e) => {
                    if (canStart) {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "var(--shadow-glow-strong)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = canStart ? "var(--shadow-md)" : "none";
                  }}
                >
                  <Play className="w-5 h-5" />
                  {options.dryRun ? "Start Dry Run" : "Start Sync"}
                </button>
              ) : (
                <>
                  <button
                    onClick={handlePauseResume}
                    className="action-btn action-btn-warning"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.background = "rgba(245, 158, 11, 0.25)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.background = "rgba(245, 158, 11, 0.15)";
                    }}
                  >
                    {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                    {isPaused ? "Resume" : "Pause"}
                  </button>
                  <button
                    onClick={handleCancel}
                    className="action-btn action-btn-danger"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.background = "rgba(239, 68, 68, 0.25)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.background = "rgba(239, 68, 68, 0.15)";
                    }}
                  >
                    <Square className="w-5 h-5" />
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel - Options */}
        <div className="options-panel">
          <OptionsPanel
            tool={options.tool}
            options={options}
            onOptionsChange={setOptions}
            disabled={isSyncing}
          />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar
        sourcePath={sourcePath}
        destinationPath={destinationPath}
        tool={options.tool}
        isSyncing={isSyncing}
        isPaused={isPaused}
        itemCount={getItemCount()}
      />

      {/* About Modal */}
      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  );
}

export default App;
