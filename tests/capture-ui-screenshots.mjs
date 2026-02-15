import fs from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { _electron as electron } from "playwright";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const artifactsDir = path.join(rootDir, "test-artifacts", "ui-screenshots");
const testImagePath = path.join(rootDir, "test-assets", "test-chroma-key.png");
const require = createRequire(import.meta.url);
const electronExecutablePath = require("electron");

let electronApp;
let context;
let page;
let traceStarted = false;

async function ensureArtifactsDir() {
  await fs.rm(artifactsDir, { recursive: true, force: true });
  await fs.mkdir(artifactsDir, { recursive: true });
}

async function capture(name) {
  if (!page) return;
  await page.screenshot({
    path: path.join(artifactsDir, `${name}.png`),
    fullPage: true
  });
}

async function run() {
  await ensureArtifactsDir();
  const launchEnv = {
    ...process.env,
    SPRITEMIGHT_E2E_IMAGE_PATH: testImagePath
  };
  delete launchEnv.ELECTRON_RUN_AS_NODE;

  electronApp = await electron.launch({
    executablePath: electronExecutablePath,
    args: [path.join(rootDir, "main.js")],
    cwd: rootDir,
    env: launchEnv
  });

  context = electronApp.context();
  await context.tracing.start({ screenshots: true, snapshots: true, sources: true });
  traceStarted = true;

  page = await electronApp.firstWindow();
  await page.setViewportSize({ width: 1440, height: 900 });

  await page.waitForSelector("#projectsHome:not(.is-hidden)");
  await capture("01-project-hub");

  await page.click("#newProjectBtn");
  await page.waitForSelector("#newProjectOverlay.is-visible");
  await capture("02-new-project-modal");

  await page.click('[data-project-type="image"]');
  await page.waitForSelector("#editorView:not(.is-hidden)");
  await capture("03-editor-initial");

  await page.dblclick("#projectTitleDisplay");
  await page.waitForSelector("#projectTitleInput:not(.is-hidden)");
  await page.fill("#projectTitleInput", "Hero Portrait Cleanup");
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => {
    const title = document.getElementById("projectTitleDisplay");
    return title && title.textContent && title.textContent.includes("Hero Portrait Cleanup");
  });
  await capture("04-editor-renamed");

  await page.click("#importImageBtn");
  await page.waitForSelector("#importedImagePreview:not(.is-hidden)");
  await capture("05-editor-imported");

  await page.click("#chromaKeyBtn");
  await page.waitForSelector("#chromaView:not(.is-hidden)");
  await capture("06-chroma-panel");

  await page.click("#pickChromaBtn");
  await page.waitForSelector("#cancelChromaPickBtn:not(.is-hidden)");
  await page.click("#chromaPreviewImage", { position: { x: 12, y: 12 } });
  await page.waitForFunction(() => {
    const status = document.getElementById("projectStatusText");
    const actions = document.getElementById("chromaResultActions");
    const hexField = document.getElementById("chromaHexField");
    return (
      status &&
      status.textContent &&
      status.textContent.toLowerCase().includes("removed selected color") &&
      hexField &&
      /^#[0-9A-F]{6}$/i.test(hexField.value) &&
      hexField.value.toUpperCase() !== "#010101" &&
      actions &&
      !actions.classList.contains("is-hidden")
    );
  });
  await capture("07-editor-chroma-keyed");

  const outputFiles = await fs.readdir(artifactsDir);
  console.log("UI screenshot test completed.");
  console.log(`Artifacts: ${artifactsDir}`);
  outputFiles.forEach((fileName) => console.log(`- ${fileName}`));
}

try {
  await run();
} catch (error) {
  await capture("error-state");
  console.error("UI screenshot test failed.");
  console.error(error);
  process.exitCode = 1;
} finally {
  if (context && traceStarted) {
    await context.tracing.stop({ path: path.join(artifactsDir, "trace.zip") });
  }
  if (electronApp) {
    await electronApp.close();
  }
}
