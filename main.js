// main.js
const { app, BrowserWindow } = require("electron");
const path = require("path");
const server = require("./server"); // express app

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL("http://localhost:3000/meetings");
  mainWindow.on("closed", () => (mainWindow = null));
}

app.whenReady().then(() => {
  // start express server first
  const port = process.env.PORT || 3000;
  server.listen(port, () => {
    console.log(`Express server listening on http://localhost:${port}`);
    createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
