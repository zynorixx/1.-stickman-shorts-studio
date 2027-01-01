import { chromium } from "playwright";
import { createServer } from "http";
import { readFile } from "fs/promises";
import { mkdir } from "fs/promises";

const PORT = 4173;
const FPS = 30;
const DURATION = 30;
const TOTAL_FRAMES = FPS * DURATION;

const server = createServer(async (req, res) => {
  try {
    const html = await readFile("src/index.html");
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(html);
  } catch {
    res.writeHead(500);
    res.end("Could not load scene");
  }
});

await mkdir("frames", { recursive: true });

server.listen(PORT);
await new Promise(resolve => server.once("listening", resolve));

const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({
    viewport: { width: 540, height: 960 },
    deviceScaleFactor: 1
  });

  await page.goto(`http://127.0.0.1:${PORT}/?manual=1`);
await page.waitForFunction(
  () => typeof window.renderFrame === "function",
  { timeout: 120000 }
);
  for (let i = 0; i < TOTAL_FRAMES; i++) {
await page.evaluate((frameNumber) => window.renderFrame(frameNumber), i);
    const filename = `frames/frame-${String(i).padStart(4, "0")}.png`;

    await page.screenshot({
      path: filename,
      animations: "allow"
    });
  }

  console.log("All 900 frames captured successfully!");
} finally {
  await browser.close();
  server.close();
}
