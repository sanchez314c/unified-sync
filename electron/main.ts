import { app, BrowserWindow, ipcMain, dialog, Menu, shell } from "electron";
import path from "path";
import { spawn, ChildProcess } from "child_process";
import commandExists from "command-exists";
import { SyncParams, SyncProgress, SyncTool } from "../src/types";
import { buildCommand } from "../src/utils/commandBuilder";
import { parseProgress, getInitialProgress } from "../src/utils/progressParser";
import { runPreflightChecks } from "../src/utils/preflightChecks";

const isMac = process.platform === "darwin";

class UnifiedSync {
  private mainWindow: BrowserWindow | null = null;
  private syncProcess: ChildProcess | null = null;
  private currentProgress: SyncProgress = getInitialProgress();
  private isPaused: boolean = false;

  private createWindow(): void {
    const preloadPath = path.join(__dirname, "preload.js");
    console.log("Preload path:", preloadPath);
    console.log("NODE_ENV:", process.env.NODE_ENV);

    this.mainWindow = new BrowserWindow({
      width: 1400,
      height: 900,
      minWidth: 1000,
      minHeight: 600,
      frame: false,
      transparent: true,
      backgroundColor: "#00000000",
      hasShadow: false,
      resizable: true,
      roundedCorners: true,
      ...(isMac ? { titleBarStyle: "hiddenInset" as const } : {}),
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        preload: preloadPath,
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: false,
        // NEVER set experimentalFeatures: true — breaks contextBridge IPC on Linux
      },
      icon: path.join(__dirname, "..", "resources", "icons", "icon.png"),
    });

    // Remove menu bar completely
    Menu.setApplicationMenu(null);

    if (process.env.NODE_ENV === "development") {
      const devUrl = process.env.VITE_DEV_SERVER_URL || "http://localhost:51187";
      this.mainWindow.loadURL(devUrl);
    } else {
      this.mainWindow.loadFile(path.join(__dirname, "../index.html"));
    }

    this.mainWindow.once("ready-to-show", () => {
      this.mainWindow?.show();
    });
  }

  private setupIPC(): void {
    // ── Window control IPC handlers ──
    ipcMain.handle("minimize-window", async () => {
      if (this.mainWindow) this.mainWindow.minimize();
    });

    ipcMain.handle("maximize-window", async () => {
      if (this.mainWindow) {
        this.mainWindow.isMaximized() ? this.mainWindow.unmaximize() : this.mainWindow.maximize();
      }
    });

    ipcMain.handle("close-window", async () => {
      if (this.mainWindow) this.mainWindow.close();
    });

    // Open external URL with protocol validation
    ipcMain.handle("open-external", async (_event, url: string) => {
      try {
        const parsed = new URL(url);
        if (["http:", "https:", "mailto:"].includes(parsed.protocol)) {
          await shell.openExternal(url);
        }
      } catch {
        console.error("Invalid URL:", url);
      }
    });

    // Folder selection
    ipcMain.handle("dialog:openDirectory", async () => {
      if (!this.mainWindow) return null;

      const { canceled, filePaths } = await dialog.showOpenDialog(this.mainWindow, {
        properties: ["openDirectory"],
      });

      return canceled ? null : filePaths[0];
    });

    // Check if tool is installed
    ipcMain.handle("sync:checkTool", async (_, tool: unknown) => {
      // Runtime guard: TypeScript types are not enforced at the IPC boundary.
      // Only allow the two known sync tools to prevent arbitrary binary probing.
      if (tool !== "rclone" && tool !== "rsync") {
        console.warn("sync:checkTool rejected unknown tool:", tool);
        return false;
      }
      try {
        await commandExists(tool);
        return true;
      } catch {
        return false;
      }
    });

    // Run pre-flight checks
    ipcMain.handle(
      "sync:preflight",
      async (
        _,
        params: unknown,
      ) => {
        // Runtime validation of IPC params — TypeScript types are not enforced at IPC boundary
        if (
          typeof params !== "object" ||
          params === null ||
          typeof (params as Record<string, unknown>).source !== "string" ||
          typeof (params as Record<string, unknown>).destination !== "string" ||
          ((params as Record<string, unknown>).tool !== "rclone" &&
            (params as Record<string, unknown>).tool !== "rsync")
        ) {
          console.warn("sync:preflight rejected invalid params:", params);
          return [];
        }
        const { source, destination, tool } = params as {
          source: string;
          destination: string;
          tool: SyncTool;
        };
        return runPreflightChecks(source, destination, tool);
      },
    );

    // Start sync operation
    ipcMain.handle("sync:start", async (_, rawParams: unknown) => {
      // Guard: prevent starting while a sync process is still running
      if (this.syncProcess) {
        console.log("Sync already in progress, ignoring start request");
        return;
      }

      // Runtime validation — IPC boundary strips TypeScript guarantees
      if (
        typeof rawParams !== "object" ||
        rawParams === null ||
        typeof (rawParams as Record<string, unknown>).source !== "string" ||
        typeof (rawParams as Record<string, unknown>).destination !== "string" ||
        typeof (rawParams as Record<string, unknown>).options !== "object"
      ) {
        console.warn("sync:start rejected invalid params");
        return;
      }
      const params = rawParams as SyncParams;
      // Validate tool is one of the two allowed values
      if (params.options.tool !== "rclone" && params.options.tool !== "rsync") {
        console.warn("sync:start rejected unknown tool:", params.options.tool);
        return;
      }

      const { source, destination, options } = params;

      // Reset progress
      this.currentProgress = getInitialProgress();
      this.isPaused = false;

      // Build command
      const command = buildCommand(source, destination, options);
      const [cmd, ...args] = command;

      console.log("Executing:", command.join(" "));

      // Spawn process
      this.syncProcess = spawn(cmd, args, {
        stdio: ["ignore", "pipe", "pipe"],
        env: { ...process.env, LANG: "en_US.UTF-8" },
      });

      // Handle stdout for progress parsing
      this.syncProcess.stdout?.on("data", (data: Buffer) => {
        const output = data.toString();
        console.log("stdout:", output);

        this.currentProgress = parseProgress(options.tool, output, this.currentProgress);
        this.currentProgress.type = "progress";
        this.mainWindow?.webContents.send("sync:progress", this.currentProgress);
      });

      // Handle stderr (rclone sends progress to stderr)
      this.syncProcess.stderr?.on("data", (data: Buffer) => {
        const output = data.toString();
        console.log("stderr:", output);

        this.currentProgress = parseProgress(options.tool, output, this.currentProgress);
        this.currentProgress.type = "progress";
        this.mainWindow?.webContents.send("sync:progress", this.currentProgress);
      });

      // Handle process exit
      this.syncProcess.on("close", (code) => {
        console.log("Process exited with code:", code);

        if (code === 0) {
          this.currentProgress.type = "complete";
          this.currentProgress.percentage = 100;
        } else if (this.currentProgress.type !== "cancelled") {
          this.currentProgress.type = "error";
        }

        this.mainWindow?.webContents.send("sync:progress", this.currentProgress);
        this.syncProcess = null;
      });

      // Handle process error
      this.syncProcess.on("error", (error) => {
        console.error("Process error:", error);
        this.currentProgress.type = "error";
        this.mainWindow?.webContents.send("sync:progress", {
          ...this.currentProgress,
          type: "error",
        });
        this.syncProcess = null;
      });
    });

    // Pause sync (SIGSTOP)
    ipcMain.handle("sync:pause", async () => {
      if (this.syncProcess && !this.isPaused) {
        this.syncProcess.kill("SIGSTOP");
        this.isPaused = true;
        console.log("Sync paused");
      }
    });

    // Resume sync (SIGCONT)
    ipcMain.handle("sync:resume", async () => {
      if (this.syncProcess && this.isPaused) {
        this.syncProcess.kill("SIGCONT");
        this.isPaused = false;
        console.log("Sync resumed");
      }
    });

    // Cancel sync
    ipcMain.handle("sync:cancel", async () => {
      if (this.syncProcess) {
        this.currentProgress.type = "cancelled";
        this.mainWindow?.webContents.send("sync:progress", this.currentProgress);

        // Resume first if paused (SIGTERM won't work on stopped process)
        if (this.isPaused) {
          this.syncProcess.kill("SIGCONT");
        }

        this.syncProcess.kill("SIGTERM");
        // Let the 'close' event handler null out syncProcess
        this.isPaused = false;
      }
    });
  }

  public async initialize(): Promise<void> {
    // ── Platform-specific Chromium flags ──
    // Must be set BEFORE app.ready — works in source AND packaged builds.
    if (process.platform === "linux") {
      app.commandLine.appendSwitch("enable-transparent-visuals");
      app.commandLine.appendSwitch("disable-gpu-compositing");
      app.commandLine.appendSwitch("no-sandbox");
    }

    await app.whenReady();
    this.setupIPC();
    this.createWindow();

    app.on("window-all-closed", () => {
      // Clean up any running sync process
      if (this.syncProcess) {
        if (this.isPaused) {
          this.syncProcess.kill("SIGCONT");
        }
        this.syncProcess.kill("SIGTERM");
      }

      if (process.platform !== "darwin") {
        app.quit();
      }
    });

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        this.createWindow();
      }
    });
  }
}

// Initialize application
const unifiedSync = new UnifiedSync();
unifiedSync.initialize().catch(console.error);
