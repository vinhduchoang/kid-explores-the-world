import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function launchRawCdp({
  profileDir,
  width = 1280,
  height = 720,
  dpr = 1,
  initialUrl = "about:blank",
  extraArgs = [],
}) {
  fs.mkdirSync(profileDir, { recursive: true });
  const executable = chromium.executablePath();
  const args = [
    "--remote-debugging-port=0",
    `--user-data-dir=${path.resolve(profileDir)}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-extensions",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-sync",
    "--disable-default-apps",
    "--disable-backgrounding-occluded-windows",
    "--disable-features=CalculateNativeWinOcclusion",
    "--autoplay-policy=document-user-activation-required",
    `--window-size=${width},${height}`,
    ...extraArgs,
    initialUrl,
  ];
  const child = spawn(executable, args, { stdio: "ignore", windowsHide: false });
  const portFile = path.join(profileDir, "DevToolsActivePort");
  let port = null;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (fs.existsSync(portFile)) {
      const content = fs.readFileSync(portFile, "utf8").split(/\r?\n/);
      if (content[0]) {
        port = Number.parseInt(content[0], 10);
        break;
      }
    }
    await sleep(100);
  }
  if (!port) {
    child.kill();
    throw new Error("Raw Chromium did not expose a DevTools port.");
  }
  let targets = [];
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      if (targets.some((target) => target.type === "page")) break;
    } catch {
      // browser is still starting
    }
    await sleep(100);
  }
  const target = targets.find((item) => item.type === "page");
  if (!target) {
    child.kill();
    throw new Error("Raw Chromium has no page target.");
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  let nextId = 1;
  const pending = new Map();
  const listeners = [];
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else if (message.method) {
      for (const listener of listeners) listener(message);
    }
  };
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = () => reject(new Error("Could not connect to raw Chromium DevTools."));
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId;
      nextId += 1;
      pending.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: dpr, mobile: false });
  await sleep(350);
  const errors = [];
  const consoleErrors = [];
  listeners.push((message) => {
    if (message.method === "Runtime.exceptionThrown") {
      errors.push(message.params.exceptionDetails?.text ?? "exception");
    }
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "));
    }
  });
  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text ?? "evaluation failed");
    return result.result.value;
  };
  const waitFor = async (expression, timeout = 120000) => {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      try {
        if (await evaluate(`Boolean(${expression})`)) return true;
      } catch {
        // navigation in progress
      }
      await sleep(100);
    }
    throw new Error(`Timed out waiting for: ${expression}`);
  };
  const click = async (x, y) => {
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  };
  const screenshot = async (filePath) => {
    const result = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
    fs.writeFileSync(filePath, Buffer.from(result.data, "base64"));
  };
  const activate = async () => {
    let state = { visibility: "unknown", focused: false };
    for (let attempt = 0; attempt < 10; attempt += 1) {
      try {
        await send("Page.bringToFront");
      } catch {
        // tab activation may be unavailable while navigating
      }
      if (process.platform === "win32") {
        spawnSync(
          "powershell.exe",
          [
            "-NoProfile",
            "-Command",
            `Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32Focus {
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool BringWindowToTop(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
}
"@
$p = Get-Process -Id ${child.pid} -ErrorAction SilentlyContinue
if ($p -and $p.MainWindowHandle -ne 0) {
  [void][Win32Focus]::ShowWindow($p.MainWindowHandle, 9)
  [void][Win32Focus]::BringWindowToTop($p.MainWindowHandle)
  [void][Win32Focus]::SetForegroundWindow($p.MainWindowHandle)
}
$ws = New-Object -ComObject WScript.Shell; [void]$ws.AppActivate(${child.pid})`,
          ],
          { encoding: "utf8", windowsHide: true },
        );
      }
      await sleep(500);
      try {
        state = JSON.parse(
          await evaluate("JSON.stringify({visibility:document.visibilityState,focused:document.hasFocus()})"),
        );
      } catch {
        state = { visibility: "unknown", focused: false };
      }
      if (state.visibility === "visible" && state.focused) return state;
    }
    return state;
  };
  return {
    port,
    send,
    evaluate,
    waitFor,
    click,
    screenshot,
    activate,
    errors,
    consoleErrors,
    navigate: async (url) => {
      await send("Page.navigate", { url });
    },
    close: async () => {
      try {
        await Promise.race([send("Browser.close"), sleep(1500)]);
      } catch {
        // already closing
      }
      try {
        socket.close();
      } catch {
        // already closed
      }
      await sleep(300);
      if (!child.killed) child.kill();
    },
  };
}
