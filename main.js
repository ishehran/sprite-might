const fs = require("fs/promises");
const path = require("path");
const { app, BrowserWindow, dialog, ipcMain } = require("electron");

const seedProjects = [
  { id: "p1", name: "Runner Dash Sprites", type: "video", updatedAt: "Updated 2 hours ago" },
  { id: "p2", name: "Forest Enemy Sheet", type: "video", updatedAt: "Updated yesterday" },
  { id: "p3", name: "HUD Icon Cleanup", type: "image", updatedAt: "Updated 3 days ago" }
];

function createMainWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 980,
    minHeight: 680,
    frame: false,
    backgroundColor: "#E8EDF2",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  window.loadFile(path.join(__dirname, "src", "index.html"));
}

app.whenReady().then(() => {
  createMainWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("projects:list", () => seedProjects);

ipcMain.handle("dialog:pickImage", async () => {
  const forcedImagePath = process.env.SPRITEMIGHT_E2E_IMAGE_PATH;
  if (forcedImagePath) {
    return { canceled: false, filePath: path.resolve(forcedImagePath) };
  }

  const focusedWindow = BrowserWindow.getFocusedWindow();
  const result = await dialog.showOpenDialog(focusedWindow ?? undefined, {
    title: "Import Image",
    properties: ["openFile"],
    filters: [
      { name: "Image Files", extensions: ["png", "jpg", "jpeg", "webp", "bmp", "gif"] }
    ]
  });

  if (result.canceled || !result.filePaths || result.filePaths.length === 0) {
    return { canceled: true, filePath: null };
  }

  return { canceled: false, filePath: result.filePaths[0] };
});

function parseImageDataUrl(dataUrl) {
  const match = /^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/.exec(dataUrl || "");
  if (!match) return null;
  const extension = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
  return {
    extension,
    buffer: Buffer.from(match[2], "base64")
  };
}

ipcMain.handle("file:save-image", async (_event, payload) => {
  const parsed = parseImageDataUrl(payload?.dataUrl);
  if (!parsed) {
    return { saved: false, reason: "invalid-data-url" };
  }

  const defaultFileName = payload?.defaultFileName || `sprite-output.${parsed.extension}`;
  const e2eExportDir = process.env.SPRITEMIGHT_E2E_EXPORT_DIR;

  let targetPath = "";
  if (e2eExportDir) {
    targetPath = path.join(path.resolve(e2eExportDir), defaultFileName);
  } else {
    const focusedWindow = BrowserWindow.getFocusedWindow();
    const result = await dialog.showSaveDialog(focusedWindow ?? undefined, {
      title: "Download Image",
      defaultPath: defaultFileName,
      filters: [{ name: "PNG Image", extensions: ["png"] }]
    });

    if (result.canceled || !result.filePath) {
      return { saved: false, canceled: true };
    }
    targetPath = result.filePath;
  }

  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, parsed.buffer);
  return { saved: true, filePath: targetPath };
});

ipcMain.on("window:control", (_event, action) => {
  const focusedWindow = BrowserWindow.getFocusedWindow();
  if (!focusedWindow) return;

  if (action === "minimize") focusedWindow.minimize();
  if (action === "maximize") {
    if (focusedWindow.isMaximized()) {
      focusedWindow.unmaximize();
      return;
    }
    focusedWindow.maximize();
  }
  if (action === "close") focusedWindow.close();
});
