import { contextBridge, ipcRenderer } from "electron";
import { ElectronAPI, SyncParams, SyncProgress, PreflightCheck, SyncTool } from "../src/types";

console.log("Preload script loading...");

const electronAPI: ElectronAPI = {
  selectFolder: () => ipcRenderer.invoke("dialog:openDirectory"),

  startSync: (params: SyncParams) => ipcRenderer.invoke("sync:start", params),

  cancelSync: () => ipcRenderer.invoke("sync:cancel"),

  pauseSync: () => ipcRenderer.invoke("sync:pause"),

  resumeSync: () => ipcRenderer.invoke("sync:resume"),

  onSyncProgress: (callback: (progress: SyncProgress) => void) => {
    const handler = (_: Electron.IpcRendererEvent, progress: SyncProgress) => callback(progress);
    ipcRenderer.on("sync:progress", handler);
    return () => {
      ipcRenderer.removeListener("sync:progress", handler);
    };
  },

  onPreflightResult: (callback: (checks: PreflightCheck[]) => void) => {
    const handler = (_: Electron.IpcRendererEvent, checks: PreflightCheck[]) => callback(checks);
    ipcRenderer.on("sync:preflight-result", handler);
    return () => {
      ipcRenderer.removeListener("sync:preflight-result", handler);
    };
  },

  checkToolInstalled: (tool: SyncTool) => ipcRenderer.invoke("sync:checkTool", tool),

  runPreflightChecks: (source: string, dest: string, tool: SyncTool) =>
    ipcRenderer.invoke("sync:preflight", { source, destination: dest, tool }),

  removeAllListeners: (channel: string) => ipcRenderer.removeAllListeners(channel),

  // Window control IPC
  minimizeWindow: () => ipcRenderer.invoke("minimize-window"),
  maximizeWindow: () => ipcRenderer.invoke("maximize-window"),
  closeWindow: () => ipcRenderer.invoke("close-window"),

  // External URL
  openExternal: (url: string) => ipcRenderer.invoke("open-external", url),
};

contextBridge.exposeInMainWorld("electronAPI", electronAPI);
console.log("Preload script loaded, electronAPI exposed");
