const appState = {
  projects: [],
  selectedProjectId: null,
  currentView: "hub",
  chromaPickMode: false
};

const THEME_STORAGE_KEY = "spritemight.theme";

const projectListEl = document.getElementById("projectList");
const projectsEmptyEl = document.getElementById("projectsEmpty");
const projectsHomeEl = document.getElementById("projectsHome");
const editorViewEl = document.getElementById("editorView");
const chromaViewEl = document.getElementById("chromaView");
const homeLogoBtnEl = document.getElementById("homeLogoBtn");
const projectTitleDisplayEl = document.getElementById("projectTitleDisplay");
const projectTitleInputEl = document.getElementById("projectTitleInput");
const projectTypeBadgeEl = document.getElementById("projectTypeBadge");
const projectStatusTextEl = document.getElementById("projectStatusText");
const importDropzoneEl = document.getElementById("importDropzone");
const importHelperTextEl = document.getElementById("importHelperText");
const importImageBtnEl = document.getElementById("importImageBtn");
const importStatusTextEl = document.getElementById("importStatusText");
const importedImagePreviewEl = document.getElementById("importedImagePreview");
const chromaKeyBtnEl = document.getElementById("chromaKeyBtn");
const chromaBackBtnEl = document.getElementById("chromaBackBtn");
const chromaColorSwatchEl = document.getElementById("chromaColorSwatch");
const chromaHexFieldEl = document.getElementById("chromaHexField");
const pickChromaBtnEl = document.getElementById("pickChromaBtn");
const cancelChromaPickBtnEl = document.getElementById("cancelChromaPickBtn");
const chromaToleranceEl = document.getElementById("chromaTolerance");
const chromaToleranceValueEl = document.getElementById("chromaToleranceValue");
const chromaPreviewFrameEl = document.getElementById("chromaPreviewFrame");
const chromaPreviewImageEl = document.getElementById("chromaPreviewImage");
const resultActionsEl = document.getElementById("chromaResultActions");
const saveResultBtnEl = document.getElementById("saveResultBtn");
const downloadResultBtnEl = document.getElementById("downloadResultBtn");
const newProjectOverlayEl = document.getElementById("newProjectOverlay");
const settingsOverlayEl = document.getElementById("settingsOverlay");
const darkModeToggleEl = document.getElementById("darkModeToggle");

const ALLOWED_IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".bmp", ".gif"]);
const importControlEls = document.querySelectorAll(".import-control");

function getProjectTypeLabel(type) {
  if (type === "video") return "Sprite editor";
  if (type === "image") return "Image editor";
  return "Unknown";
}

function getProjectTypeClass(type) {
  if (type === "video") return "project-type--sprite";
  if (type === "image") return "project-type--image";
  return "";
}

function getEditorBadgeClass(type) {
  if (type === "video") return "editor-badge editor-badge--sprite";
  if (type === "image") return "editor-badge editor-badge--image";
  return "editor-badge";
}

function rgbToHex(r, g, b) {
  const toHex = (value) => value.toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function getFileExtension(filePath) {
  const match = filePath.toLowerCase().match(/\.([a-z0-9]+)$/i);
  return match ? `.${match[1]}` : "";
}

function isSupportedImagePath(filePath) {
  return ALLOWED_IMAGE_EXTENSIONS.has(getFileExtension(filePath));
}

function getSelectedProject() {
  return appState.projects.find((project) => project.id === appState.selectedProjectId) || null;
}

function markProjectUpdated(project, label = "Updated just now") {
  if (!project) return;
  project.updatedAt = label;
}

function toFileUrl(filePath) {
  const normalized = filePath.replace(/\\/g, "/");
  return encodeURI(`file:///${normalized}`);
}

function getBaseName(filePath) {
  const segments = filePath.split(/[\\/]/);
  return segments[segments.length - 1] || filePath;
}

function openNewProjectOverlay() {
  newProjectOverlayEl?.classList.add("is-visible");
}

function closeNewProjectOverlay() {
  newProjectOverlayEl?.classList.remove("is-visible");
}

function openSettingsOverlay() {
  settingsOverlayEl?.classList.add("is-visible");
}

function closeSettingsOverlay() {
  settingsOverlayEl?.classList.remove("is-visible");
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("theme-dark", isDark);
  if (darkModeToggleEl) {
    darkModeToggleEl.checked = isDark;
  }
  localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
}

function initializeTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "dark" || savedTheme === "light") {
    applyTheme(savedTheme);
    return;
  }
  applyTheme("dark");
}

function showProjectHub() {
  appState.currentView = "hub";
  setChromaPickMode(false);
  projectsHomeEl?.classList.remove("is-hidden");
  editorViewEl?.classList.add("is-hidden");
  chromaViewEl?.classList.add("is-hidden");
}

function showEditorView() {
  appState.currentView = "editor";
  editorViewEl?.classList.remove("is-hidden");
  projectsHomeEl?.classList.add("is-hidden");
  chromaViewEl?.classList.add("is-hidden");
}

function showChromaView() {
  appState.currentView = "chroma";
  chromaViewEl?.classList.remove("is-hidden");
  editorViewEl?.classList.add("is-hidden");
  projectsHomeEl?.classList.add("is-hidden");
}

function renderActiveProjectName() {
  const selectedProject = getSelectedProject();
  const projectName = selectedProject?.name?.trim() || "Untitled";

  if (projectTitleDisplayEl) {
    projectTitleDisplayEl.textContent = projectName;
  }
  if (projectTitleInputEl) {
    projectTitleInputEl.value = projectName;
  }
}

function renderProjectContext() {
  const selectedProject = getSelectedProject();
  if (!selectedProject) return;

  if (projectTypeBadgeEl) {
    projectTypeBadgeEl.textContent = getProjectTypeLabel(selectedProject.type);
    projectTypeBadgeEl.className = getEditorBadgeClass(selectedProject.type);
  }

  if (projectStatusTextEl) {
    projectStatusTextEl.textContent = selectedProject.statusNote || selectedProject.updatedAt || "Updated just now";
  }
}

function setImportStatus(text, isError = false) {
  if (!importStatusTextEl) return;
  importStatusTextEl.textContent = text;
  importStatusTextEl.classList.toggle("import-copy--error", isError);
}

function setImportControlsVisible(visible) {
  importControlEls.forEach((element) => {
    element.classList.toggle("is-hidden", !visible);
  });
}

function setResultActionsVisible(visible) {
  resultActionsEl?.classList.toggle("is-hidden", !visible);
}

function setChromaPickMode(enabled) {
  const selectedProject = getSelectedProject();
  const canPickColor = Boolean(selectedProject?.resultDataUrl);
  appState.chromaPickMode = Boolean(enabled) && canPickColor;
  pickChromaBtnEl?.classList.toggle("is-hidden", appState.chromaPickMode);
  cancelChromaPickBtnEl?.classList.toggle("is-hidden", !appState.chromaPickMode);
  chromaPreviewFrameEl?.classList.toggle("is-picking", appState.chromaPickMode);
}

function normalizeProjectImageState(project) {
  if (!project) return;
  if (!project.sourceDataUrl) project.sourceDataUrl = null;
  if (!project.resultDataUrl) project.resultDataUrl = null;
  if (!project.chromaApplied) project.chromaApplied = false;
  if (!project.statusNote) project.statusNote = "";
  if (!project.chromaTolerance && project.chromaTolerance !== 0) project.chromaTolerance = 79;
  if (!project.chromaHex) project.chromaHex = "#010101";
  if (!project.chromaTarget) project.chromaTarget = null;
}

function loadImageElement(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image."));
    image.src = source;
  });
}

function imageElementToPngDataUrl(image) {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return "";
  context.drawImage(image, 0, 0);
  return canvas.toDataURL("image/png");
}

function renderImportedImage() {
  const selectedProject = getSelectedProject();
  normalizeProjectImageState(selectedProject);
  const previewSource = selectedProject?.resultDataUrl || (selectedProject?.imagePath ? toFileUrl(selectedProject.imagePath) : null);

  if (!previewSource) {
    importedImagePreviewEl?.classList.add("is-hidden");
    if (importedImagePreviewEl) {
      importedImagePreviewEl.removeAttribute("src");
    }
    setImportStatus("Import one image to start editing.");
    setImportControlsVisible(true);
    setResultActionsVisible(false);
    importDropzoneEl?.classList.remove("has-image");
    if (chromaKeyBtnEl) {
      chromaKeyBtnEl.disabled = true;
    }
    setChromaPickMode(false);
    return;
  }

  if (importedImagePreviewEl) {
    importedImagePreviewEl.src = previewSource;
    importedImagePreviewEl.classList.remove("is-hidden");
  }
  setImportControlsVisible(false);
  importDropzoneEl?.classList.add("has-image");
  if (chromaKeyBtnEl) {
    chromaKeyBtnEl.disabled = false;
  }
  setResultActionsVisible(false);
}

function renderEditor() {
  renderActiveProjectName();
  renderProjectContext();
  renderImportedImage();
}

function renderChromaSidebar() {
  const selectedProject = getSelectedProject();
  normalizeProjectImageState(selectedProject);
  if (!selectedProject) return;

  const hex = selectedProject.chromaHex || "#010101";
  if (chromaHexFieldEl) {
    chromaHexFieldEl.value = hex;
  }
  if (chromaColorSwatchEl) {
    chromaColorSwatchEl.style.background = hex;
  }

  if (chromaToleranceEl) {
    chromaToleranceEl.value = String(selectedProject.chromaTolerance);
  }
  if (chromaToleranceValueEl) {
    chromaToleranceValueEl.textContent = String(selectedProject.chromaTolerance);
  }
}

function renderChromaPreview() {
  const selectedProject = getSelectedProject();
  normalizeProjectImageState(selectedProject);

  const previewSource = selectedProject?.resultDataUrl || null;
  if (!previewSource) {
    chromaPreviewImageEl?.classList.add("is-hidden");
    if (chromaPreviewImageEl) {
      chromaPreviewImageEl.removeAttribute("src");
    }
    setResultActionsVisible(false);
    return;
  }

  if (chromaPreviewImageEl) {
    chromaPreviewImageEl.src = previewSource;
    chromaPreviewImageEl.classList.remove("is-hidden");
  }
  setResultActionsVisible(Boolean(selectedProject?.chromaApplied));
}

function renderChromaView() {
  renderProjectContext();
  renderChromaSidebar();
  renderChromaPreview();
  setChromaPickMode(appState.chromaPickMode);
}

function createProject(type) {
  const id = `p${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  appState.projects.unshift({
    id,
    type,
    name: "Untitled",
    updatedAt: "Updated just now",
    imagePath: null,
    sourceDataUrl: null,
    resultDataUrl: null,
    chromaApplied: false,
    statusNote: "",
    chromaHex: "#010101",
    chromaTarget: null,
    chromaTolerance: 79
  });
  appState.selectedProjectId = id;
  setChromaPickMode(false);
  renderProjects();
  showEditorView();
  renderEditor();
}

function renderProjects() {
  projectListEl.innerHTML = "";

  if (appState.projects.length === 0) {
    projectsEmptyEl?.classList.remove("is-hidden");
    return;
  }

  projectsEmptyEl?.classList.add("is-hidden");

  appState.projects.forEach((project) => {
    const li = document.createElement("li");
    li.className = "project-item";
    if (project.id === appState.selectedProjectId) {
      li.classList.add("is-active");
    }

    li.innerHTML = `
      <span class="project-name">${project.name}</span>
      <span class="project-type ${getProjectTypeClass(project.type)}">
        ${getProjectTypeLabel(project.type)}
      </span>
      <span class="project-updated">${project.updatedAt}</span>
    `;

    li.addEventListener("click", () => {
      appState.selectedProjectId = project.id;
      setChromaPickMode(false);
      renderProjects();
      showEditorView();
      renderEditor();
    });

    projectListEl.appendChild(li);
  });
}

function startProjectRename() {
  if (!projectTitleDisplayEl || !projectTitleInputEl) return;
  projectTitleDisplayEl.classList.add("is-hidden");
  projectTitleInputEl.classList.remove("is-hidden");
  projectTitleInputEl.focus();
  projectTitleInputEl.select();
}

function finishProjectRename() {
  if (!projectTitleDisplayEl || !projectTitleInputEl) return;

  const selectedProject = getSelectedProject();
  if (selectedProject) {
    const sanitizedName = projectTitleInputEl.value.trim() || "Untitled";
    selectedProject.name = sanitizedName;
    markProjectUpdated(selectedProject);
  }

  renderActiveProjectName();
  renderProjectContext();
  renderProjects();
  projectTitleInputEl.classList.add("is-hidden");
  projectTitleDisplayEl.classList.remove("is-hidden");
}

function liveUpdateProjectName() {
  const selectedProject = getSelectedProject();
  if (!selectedProject || !projectTitleInputEl || !projectTitleDisplayEl) return;

  const liveName = projectTitleInputEl.value.trim() || "Untitled";
  selectedProject.name = liveName;
  markProjectUpdated(selectedProject);
  projectTitleDisplayEl.textContent = liveName;
  renderProjectContext();
  renderProjects();
}

async function applyImportedImageToProject(filePath) {
  const selectedProject = getSelectedProject();
  if (!selectedProject) return;

  if (!filePath || !isSupportedImagePath(filePath)) {
    setImportStatus("Please import one supported image file.", true);
    return;
  }

  const sourceUrl = toFileUrl(filePath);
  const loadedImage = await loadImageElement(sourceUrl);
  const sourceDataUrl = imageElementToPngDataUrl(loadedImage);
  if (!sourceDataUrl) {
    setImportStatus("Could not process imported image.", true);
    return;
  }

  selectedProject.imagePath = filePath;
  selectedProject.sourceDataUrl = sourceDataUrl;
  selectedProject.resultDataUrl = sourceDataUrl;
  selectedProject.chromaApplied = false;
  selectedProject.chromaHex = "#010101";
  selectedProject.chromaTarget = null;
  selectedProject.chromaTolerance = 79;
  selectedProject.statusNote = `Imported: ${getBaseName(filePath)}`;
  markProjectUpdated(selectedProject);
  setChromaPickMode(false);
  renderProjectContext();
  renderProjects();
  renderImportedImage();
}

async function importSingleImage() {
  const selectedProject = getSelectedProject();
  if (!selectedProject) return;

  const result = await window.desktopApi?.pickImageFile?.();
  if (!result || result.canceled || !result.filePath) return;

  await applyImportedImageToProject(result.filePath);
}

function sanitizeFileName(input) {
  return (input || "untitled")
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, " ")
    .trim() || "untitled";
}

function getSampleCoordinatesFromEvent(event, image, width, height) {
  const rect = image.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;

  const xRatio = (event.clientX - rect.left) / rect.width;
  const yRatio = (event.clientY - rect.top) / rect.height;
  const clampedX = Math.min(Math.max(xRatio, 0), 1);
  const clampedY = Math.min(Math.max(yRatio, 0), 1);

  return {
    x: Math.min(width - 1, Math.max(0, Math.floor(clampedX * width))),
    y: Math.min(height - 1, Math.max(0, Math.floor(clampedY * height)))
  };
}

async function applyChromaToProject(project, targetColor, tolerance) {
  if (!project?.sourceDataUrl || !targetColor) return;

  const baseImage = await loadImageElement(project.sourceDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = baseImage.naturalWidth;
  canvas.height = baseImage.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return;

  context.drawImage(baseImage, 0, 0);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const toleranceSquared = tolerance * tolerance;
  let removedPixels = 0;
  let remainingTargetPixels = 0;

  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3];
    if (alpha === 0) continue;
    const dr = data[index] - targetColor.r;
    const dg = data[index + 1] - targetColor.g;
    const db = data[index + 2] - targetColor.b;
    const distanceSquared = dr * dr + dg * dg + db * db;
    if (distanceSquared <= toleranceSquared) {
      data[index + 3] = 0;
      removedPixels += 1;
    }
  }

  for (let index = 0; index < data.length; index += 4) {
    const alpha = data[index + 3];
    if (alpha === 0) continue;
    const dr = data[index] - targetColor.r;
    const dg = data[index + 1] - targetColor.g;
    const db = data[index + 2] - targetColor.b;
    const distanceSquared = dr * dr + dg * dg + db * db;
    if (distanceSquared <= toleranceSquared) {
      remainingTargetPixels += 1;
    }
  }

  context.putImageData(imageData, 0, 0);
  project.resultDataUrl = canvas.toDataURL("image/png");
  project.chromaApplied = removedPixels > 0;
  markProjectUpdated(project);

  if (removedPixels === 0) {
    project.statusNote = "No matching pixels found for the selected color.";
  } else if (remainingTargetPixels === 0) {
    project.statusNote = "Removed selected color completely.";
  } else {
    project.statusNote = `Removed selected color. ${remainingTargetPixels} matching pixels remain.`;
  }
}

async function applyPickedColorRemoval(event) {
  if (!appState.chromaPickMode) return;

  const selectedProject = getSelectedProject();
  if (!selectedProject?.resultDataUrl) return;

  const loadedImage = await loadImageElement(selectedProject.resultDataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = loadedImage.naturalWidth;
  canvas.height = loadedImage.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return;

  const sampleCoords = getSampleCoordinatesFromEvent(
    event,
    chromaPreviewImageEl,
    canvas.width,
    canvas.height
  );
  if (!sampleCoords) return;

  context.drawImage(loadedImage, 0, 0);
  const sampleData = context.getImageData(sampleCoords.x, sampleCoords.y, 1, 1).data;
  const target = {
    r: sampleData[0],
    g: sampleData[1],
    b: sampleData[2],
    a: sampleData[3]
  };

  if (target.a === 0) {
    selectedProject.statusNote = "Selected pixel is already transparent. Pick another color.";
    renderProjectContext();
    setChromaPickMode(false);
    return;
  }

  selectedProject.chromaTarget = target;
  selectedProject.chromaHex = rgbToHex(target.r, target.g, target.b);

  await applyChromaToProject(
    selectedProject,
    selectedProject.chromaTarget,
    selectedProject.chromaTolerance
  );

  setChromaPickMode(false);
  renderProjectContext();
  renderProjects();
  renderImportedImage();
  renderChromaView();
}

function activateChromaPicker() {
  const selectedProject = getSelectedProject();
  if (!selectedProject?.resultDataUrl) return;

  const nextEnabled = !appState.chromaPickMode;
  setChromaPickMode(nextEnabled);
  selectedProject.statusNote = nextEnabled
    ? "Chroma picker active. Click a color on the preview."
    : "Chroma picker canceled.";
  renderProjectContext();
  renderChromaView();
}

function saveCurrentOutcome() {
  const selectedProject = getSelectedProject();
  if (!selectedProject?.resultDataUrl) return;

  selectedProject.sourceDataUrl = selectedProject.resultDataUrl;
  selectedProject.chromaApplied = true;
  selectedProject.statusNote = "Saved changes to project.";
  markProjectUpdated(selectedProject);
  setChromaPickMode(false);
  renderProjectContext();
  renderProjects();
  renderImportedImage();
  renderChromaView();
}

async function downloadCurrentOutcome() {
  const selectedProject = getSelectedProject();
  if (!selectedProject?.resultDataUrl) return;

  const safeName = sanitizeFileName(selectedProject.name);
  const saveResult = await window.desktopApi?.saveImageFile?.(
    selectedProject.resultDataUrl,
    `${safeName || "untitled"}-output.png`
  );

  if (!saveResult || !saveResult.saved) {
    if (saveResult?.canceled) {
      selectedProject.statusNote = "Download canceled.";
      renderProjectContext();
    }
    return;
  }

  selectedProject.statusNote = `Downloaded: ${getBaseName(saveResult.filePath)}`;
  markProjectUpdated(selectedProject);
  setChromaPickMode(false);
  renderProjectContext();
  renderProjects();
  renderChromaView();
}

function preventDefaultEvent(event) {
  event.preventDefault();
  event.stopPropagation();
}

async function handleDropImport(event) {
  preventDefaultEvent(event);
  importDropzoneEl?.classList.remove("is-dragover");

  const files = event.dataTransfer?.files;
  if (!files || files.length === 0) {
    return;
  }

  if (files.length > 1) {
    setImportStatus("Please drop only one image file at a time.", true);
    return;
  }

  const droppedFile = files[0];
  const droppedPath = droppedFile?.path || "";
  if (!droppedPath) {
    setImportStatus("Could not read dropped file path.", true);
    return;
  }

  await applyImportedImageToProject(droppedPath);
}

function attachEvents() {
  document.getElementById("newProjectBtn")?.addEventListener("click", () => {
    openNewProjectOverlay();
  });

  homeLogoBtnEl?.addEventListener("click", () => {
    showProjectHub();
  });

  document.getElementById("settingsBtn")?.addEventListener("click", () => {
    openSettingsOverlay();
  });

  document.querySelectorAll("[data-project-type]").forEach((button) => {
    button.addEventListener("click", () => {
      createProject(button.dataset.projectType);
      closeNewProjectOverlay();
    });
  });

  document.getElementById("cancelNewProjectBtn")?.addEventListener("click", () => {
    closeNewProjectOverlay();
  });

  newProjectOverlayEl?.addEventListener("click", (event) => {
    if (event.target === newProjectOverlayEl) {
      closeNewProjectOverlay();
    }
  });

  document.getElementById("closeSettingsBtn")?.addEventListener("click", () => {
    closeSettingsOverlay();
  });

  settingsOverlayEl?.addEventListener("click", (event) => {
    if (event.target === settingsOverlayEl) {
      closeSettingsOverlay();
    }
  });

  darkModeToggleEl?.addEventListener("change", () => {
    applyTheme(darkModeToggleEl.checked ? "dark" : "light");
  });

  importImageBtnEl?.addEventListener("click", async (event) => {
    event.stopPropagation();
    await importSingleImage();
  });

  importDropzoneEl?.addEventListener("click", async (event) => {
    if (event.target.closest("#importImageBtn")) return;
    const selectedProject = getSelectedProject();
    if (selectedProject?.resultDataUrl) return;
    await importSingleImage();
  });

  importDropzoneEl?.addEventListener("keydown", async (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const selectedProject = getSelectedProject();
    if (selectedProject?.resultDataUrl) return;
    event.preventDefault();
    await importSingleImage();
  });

  ["dragenter", "dragover", "dragleave", "drop"].forEach((eventName) => {
    importDropzoneEl?.addEventListener(eventName, preventDefaultEvent);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    importDropzoneEl?.addEventListener(eventName, () => {
      importDropzoneEl.classList.add("is-dragover");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    importDropzoneEl?.addEventListener(eventName, () => {
      importDropzoneEl.classList.remove("is-dragover");
    });
  });

  importDropzoneEl?.addEventListener("drop", async (event) => {
    await handleDropImport(event);
  });

  chromaKeyBtnEl?.addEventListener("click", () => {
    const selectedProject = getSelectedProject();
    if (!selectedProject?.resultDataUrl) return;
    setChromaPickMode(false);
    showChromaView();
    renderChromaView();
  });

  chromaBackBtnEl?.addEventListener("click", () => {
    setChromaPickMode(false);
    showEditorView();
    renderEditor();
  });

  pickChromaBtnEl?.addEventListener("click", () => {
    activateChromaPicker();
  });

  cancelChromaPickBtnEl?.addEventListener("click", () => {
    const selectedProject = getSelectedProject();
    setChromaPickMode(false);
    if (selectedProject) {
      selectedProject.statusNote = "Chroma picker canceled.";
    }
    renderProjectContext();
    renderChromaView();
  });

  chromaPreviewImageEl?.addEventListener("click", async (event) => {
    if (!appState.chromaPickMode) return;
    event.stopPropagation();
    await applyPickedColorRemoval(event);
  });

  chromaToleranceEl?.addEventListener("input", async () => {
    const selectedProject = getSelectedProject();
    if (!selectedProject) return;

    selectedProject.chromaTolerance = Number(chromaToleranceEl.value);
    if (chromaToleranceValueEl) {
      chromaToleranceValueEl.textContent = String(selectedProject.chromaTolerance);
    }

    if (selectedProject.chromaTarget) {
      await applyChromaToProject(
        selectedProject,
        selectedProject.chromaTarget,
        selectedProject.chromaTolerance
      );
      renderProjectContext();
      renderProjects();
      renderImportedImage();
      renderChromaView();
    }
  });

  saveResultBtnEl?.addEventListener("click", (event) => {
    event.stopPropagation();
    saveCurrentOutcome();
  });

  downloadResultBtnEl?.addEventListener("click", async (event) => {
    event.stopPropagation();
    await downloadCurrentOutcome();
  });

  projectTitleDisplayEl?.addEventListener("dblclick", () => {
    startProjectRename();
  });

  projectTitleInputEl?.addEventListener("input", () => {
    liveUpdateProjectName();
  });

  projectTitleInputEl?.addEventListener("blur", () => {
    finishProjectRename();
  });

  projectTitleInputEl?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      finishProjectRename();
    }
    if (event.key === "Escape") {
      renderActiveProjectName();
      projectTitleInputEl.classList.add("is-hidden");
      projectTitleDisplayEl?.classList.remove("is-hidden");
    }
  });

  const controls = {
    minBtn: "minimize",
    maxBtn: "maximize",
    closeBtn: "close"
  };

  Object.entries(controls).forEach(([id, action]) => {
    const button = document.getElementById(id);
    if (!button) return;
    button.addEventListener("click", () => {
      window.desktopApi?.controlWindow(action);
    });
  });
}

async function loadProjects() {
  if (window.desktopApi?.listProjects) {
    appState.projects = await window.desktopApi.listProjects();
  } else {
    appState.projects = [];
  }

  if (appState.projects.length > 0) {
    appState.selectedProjectId = appState.projects[0].id;
  }
}

async function boot() {
  initializeTheme();
  await loadProjects();
  renderProjects();
  showProjectHub();
  attachEvents();
}

boot();
