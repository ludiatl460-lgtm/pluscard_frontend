const { app, BrowserWindow, dialog, shell, utilityProcess } = require("electron");
const http = require("node:http");
const path = require("node:path");

const HOST = "127.0.0.1";
const PORT = 4317;
const APP_URL = `http://${HOST}:${PORT}`;
let serverProcess;
let mainWindow;
let serverExited = false;

function startFrontendServer() {
  const serverRoot = app.isPackaged
    ? path.join(process.resourcesPath, "app")
    : app.getAppPath();
  const env = {
    ...process.env,
    NODE_ENV: app.isPackaged ? "production" : "development",
    HOSTNAME: HOST,
    PORT: String(PORT),
  };

  if (app.isPackaged) {
    serverProcess = utilityProcess.fork(path.join(serverRoot, "server.js"), [], {
      cwd: serverRoot,
      env,
      stdio: "ignore",
    });
  } else {
    const nextCli = path.join(serverRoot, "node_modules", "next", "dist", "bin", "next");
    serverProcess = utilityProcess.fork(
      nextCli,
      ["dev", "--hostname", HOST, "--port", String(PORT)],
      { cwd: serverRoot, env, stdio: "ignore" },
    );
  }

  serverProcess.once("exit", () => {
    serverExited = true;
  });
}

function waitForFrontend() {
  const timeoutAt = Date.now() + 90_000;

  return new Promise((resolve, reject) => {
    const check = () => {
      if (serverExited) {
        reject(new Error("The frontend server stopped before it became ready."));
        return;
      }

      const request = http.get(APP_URL, (response) => {
        response.resume();
        if (response.statusCode && response.statusCode < 500) {
          resolve();
        } else {
          retry();
        }
      });

      request.setTimeout(2_000, () => request.destroy());
      request.on("error", retry);
    };

    const retry = () => {
      if (Date.now() >= timeoutAt) {
        reject(new Error(`Frontend did not start at ${APP_URL} within 90 seconds.`));
        return;
      }
      setTimeout(check, 500);
    };

    check();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      void shell.openExternal(url);
    }
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (new URL(url).origin !== APP_URL) {
      event.preventDefault();
      if (url.startsWith("https://") || url.startsWith("http://")) {
        void shell.openExternal(url);
      }
    }
  });

  mainWindow.on("closed", () => {
    mainWindow = undefined;
  });

  void mainWindow.loadURL(APP_URL);
}

app.whenReady().then(async () => {
  try {
    startFrontendServer();
    await waitForFrontend();
    createWindow();
  } catch (error) {
    dialog.showErrorBox(
      "PlusCard Reconciliation could not start",
      error instanceof Error ? error.message : String(error),
    );
    app.quit();
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("before-quit", () => {
  if (serverProcess && !serverExited) {
    serverProcess.kill();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
