RapidCopyAI: Developer Starter KitThis document provides the "boilerplate" code for the critical sections described in the PRD. Copy these snippets into your project to get past the setup phase and focus on the logic.1. Phase 1: The Electron "Main" ProcessFile: main.js (or electron/main.ts)Purpose: This is the entry point. It sets up the window and listens for the "Select Folder" command from the UI.const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');

function createWindow() {
const mainWindow = new BrowserWindow({
width: 800,
height: 600,
webPreferences: {
preload: path.join(\_\_dirname, 'preload.js'), // Important for security
nodeIntegration: false, // keep false for security
contextIsolation: true // keep true for security
}
});

// Load your React App (dev url or built file)
mainWindow.loadURL('http://localhost:3000');
}

// IPC Listener: When UI asks to select a folder
ipcMain.handle('dialog:openDirectory', async () => {
const { canceled, filePaths } = await dialog.showOpenDialog({
properties: ['openDirectory']
});
if (canceled) {
return null;
} else {
return filePaths[0]; // Return the selected path string
}
});

app.whenReady().then(createWindow); 2. Phase 1: The React UI SkeletonFile: src/App.jsxPurpose: The visual interface. It doesn't do the copying; it just gathers the paths and sends them to the main process.import React, { useState } from 'react';

export default function App() {
const [source, setSource] = useState('');
const [dest, setDest] = useState('');
const [status, setStatus] = useState('Idle');

// Helper to ask Main process to open folder dialog
const handleSelect = async (setPathFn) => {
// Assuming you exposed 'electronAPI' in your preload.js
const path = await window.electronAPI.selectFolder();
if (path) setPathFn(path);
};

const startCopy = () => {
if (!source || !dest) return alert("Please select paths!");
setStatus('Copying...');

    // Trigger the Worker (via Main process)
    window.electronAPI.startCopy({ source, dest });

};

return (

<div className="p-8 bg-gray-900 text-white h-screen font-sans">
<h1 className="text-3xl font-bold mb-6 text-blue-400">RapidCopyAI</h1>

      <div className="space-y-4">
        {/* Source Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={source}
            readOnly
            placeholder="Source Folder"
            className="flex-1 p-2 rounded bg-gray-800 border border-gray-700"
          />
          <button onClick={() => handleSelect(setSource)} className="bg-gray-700 px-4 rounded hover:bg-gray-600">
            Select Source
          </button>
        </div>

        {/* Destination Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={dest}
            readOnly
            placeholder="Destination Folder"
            className="flex-1 p-2 rounded bg-gray-800 border border-gray-700"
          />
          <button onClick={() => handleSelect(setDest)} className="bg-gray-700 px-4 rounded hover:bg-gray-600">
            Select Dest
          </button>
        </div>

        <button
          onClick={startCopy}
          className="w-full py-4 mt-4 bg-green-600 hover:bg-green-500 font-bold rounded text-xl transition-colors"
        >
          START RAPID COPY
        </button>

        <div className="mt-4 text-center text-gray-400">
          Status: <span className="text-white">{status}</span>
        </div>
      </div>
    </div>

);
} 3. Phase 2 & 3: The Worker (The Engine)File: resources/copyWorker.jsPurpose: This runs in a background thread. It handles the heavy loop so the UI doesn't freeze.const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');
const path = require('path');
const { pipeline } = require('stream/promises');

// 1. Get data passed from Main Process
const { sourceRoot, destRoot, options } = workerData;

async function startJob() {
try {
// TODO: Use 'recursive-readdir' or fs.readdirSync to get all files
const allFiles = ['example-video.mp4', 'photo.jpg']; // Mock list for starter

    let count = 0;

    for (const fileName of allFiles) {
      const srcPath = path.join(sourceRoot, fileName);

      // 2. AI Feature: Smart Sort Path Logic (Phase 4)
      // If smart sort is on, we change the destination folder structure
      let finalDestFolder = destRoot;
      if (options.smartSort) {
         const ext = path.extname(fileName).toLowerCase();
         if (['.jpg', '.png'].includes(ext)) finalDestFolder = path.join(destRoot, 'Photos');
         else if (['.mp4', '.mov'].includes(ext)) finalDestFolder = path.join(destRoot, 'Videos');
      }

      // Ensure folder exists
      if (!fs.existsSync(finalDestFolder)) fs.mkdirSync(finalDestFolder, { recursive: true });

      const destPath = path.join(finalDestFolder, fileName);

      // 3. The Copy Operation (Stream)
      // We use streams to keep memory usage low
      await pipeline(
        fs.createReadStream(srcPath),
        fs.createWriteStream(destPath)
      );

      count++;

      // 4. Send progress back to UI
      parentPort.postMessage({
        type: 'progress',
        completed: count,
        total: allFiles.length,
        currentFile: fileName
      });
    }

    parentPort.postMessage({ type: 'done' });

} catch (error) {
parentPort.postMessage({ type: 'error', message: error.message });
}
}

startJob(); 4. Phase 4: AI & NLP LogicFile: src/utils/nlpParser.jsPurpose: A starter function to interpret natural language commands typed by the user./\*\*

- Parses a user string like "Copy C:/Downloads to D:/Backup"
- Returns an object with source and destination, or null if failed.
  \*/
  export function parseCopyCommand(inputString) {
  // 1. Normalize input (lower case command, keep paths case sensitive if needed)
  const raw = inputString.trim();

// 2. Simple Regex for "Copy [X] to [Y]"
// Note: This is a basic starter. Paths with spaces might need quotes logic.
const regex = /^copy\s+(.+)\s+to\s+(.+)$/i;
const match = raw.match(regex);

if (match) {
return {
command: 'copy',
sourcePath: match[1].trim(), // First capture group
destPath: match[2].trim(), // Second capture group
};
}

// Fallback or error
return null;
}

// Example Usage:
// const cmd = parseCopyCommand("Copy /Users/Me/Docs to /Volumes/USB");
// if (cmd) setSource(cmd.sourcePath); setDest(cmd.destPath);
