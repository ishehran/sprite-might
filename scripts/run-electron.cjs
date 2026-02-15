const { spawn } = require("child_process");

const electronExecutable = require("electron");
const env = { ...process.env };
delete env.ELECTRON_RUN_AS_NODE;

const child = spawn(electronExecutable, ["."], {
  cwd: process.cwd(),
  env,
  stdio: "inherit"
});

child.on("error", (error) => {
  console.error("Failed to launch Electron:", error);
  process.exit(1);
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
