import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { chromium } from "playwright";

const root = resolve(".");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".css": "text/css; charset=utf-8" };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://127.0.0.1").pathname);
    const relativePath = pathname === "/" ? "/index.html" : pathname;
    const file = resolve(root, "." + relativePath);
    if (file !== root && !file.startsWith(root + sep)) throw new Error("Invalid path");
    const body = await readFile(file);
    response.writeHead(200, { "content-type": mime[extname(file)] || "application/octet-stream", "cache-control": "no-store" });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
});

const browser = await chromium.launch({ headless: true });
let pageErrors = [];
let consoleErrors = [];
let failedRequests = [];
try {
  await new Promise(resolveListen => server.listen(4173, "127.0.0.1", resolveListen));
  const page = await browser.newPage();
  page.on("pageerror", error => pageErrors.push(error.message));
  page.on("console", message => { if (message.type() === "error") consoleErrors.push(message.text()); });
  page.on("requestfailed", request => failedRequests.push(request.url() + ": " + (request.failure()?.errorText || "failed")));
  const response = await page.goto("http://127.0.0.1:4173/", { waitUntil: "domcontentloaded" });
  if (!response?.ok()) throw new Error("Application page did not load successfully");
  await page.waitForTimeout(750);
  await page.locator('[data-sheet="navigator"]').click();
  if (await page.locator("#profileShape").isHidden()) {
    throw new Error("Navigator panel remained hidden after click. Page errors: " + pageErrors.join(" | ") + "; console errors: " + consoleErrors.join(" | ") + "; failed requests: " + failedRequests.join(" | "));
  }
  await page.locator("#profileShape").waitFor({ state: "visible" });
  await page.waitForFunction(() => document.querySelector("#profileShape")?.textContent.includes("24"));
  await page.locator("#profileTable table tbody tr").first().waitFor();
  await page.locator("#navigatorFlow .navigator-card").first().waitFor();
  const navigatorErrors = await page.locator("#navigatorFlow .navigator-error").allTextContents();
  if (navigatorErrors.some(message => message.trim().length > 0)) throw new Error("Navigator displayed an error state: " + navigatorErrors.join(" | ") + "; page errors: " + pageErrors.join(" | "));
  const firstPrompt = await page.locator("#navigatorFlow h3").first().textContent();
  const select = page.locator("#navQuestionForm select").first();
  await select.waitFor();
  if (await select.locator("option").count() < 2) throw new Error("Initial question has no selectable options");
  await select.selectOption({ index: 1 });
  await page.locator("#navQuestionForm button[type=submit]").click();
  await page.locator("#navigatorFlow h3").first().waitFor();
  const nextPrompt = await page.locator("#navigatorFlow h3").first().textContent();
  if (!nextPrompt || nextPrompt === firstPrompt) throw new Error("Answer submission did not advance the question");
  await page.locator("#language").selectOption("ja");
  await page.waitForFunction(() => document.documentElement.lang === "ja");
  if (!(await page.locator("#navigatorFlow h3").count())) throw new Error("Language switch lost the active question");
  await page.locator("#language").selectOption("en");
  const restoredPrompt = await page.locator("#navigatorFlow h3").first().textContent();
  if (restoredPrompt !== nextPrompt) throw new Error("Language-only switching changed the active question or reset answers");
  await page.locator('[data-sheet="data"]').click();
  await page.locator("#csv").setInputFiles({
    name: "browser-smoke.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("group,score\nA,10\nB,20\nA,30\n")
  });
  await page.waitForFunction(() => document.querySelector("#shape")?.textContent.includes("3 rows") && document.querySelector("#shape")?.textContent.includes("2 variables"));
  await page.locator('[data-sheet="navigator"]').click();
  await page.waitForFunction(() => document.querySelector("#profileShape")?.textContent.includes("3"));
  if (await page.locator("#profileTable tbody tr").count() !== 2) throw new Error("CSV import did not refresh the profile columns");
  if (pageErrors.length) throw new Error("Browser runtime errors: " + pageErrors.join(" | "));
  process.stdout.write("Browser smoke passed: initial profile, catalog/question render, answer progression, language re-render, and CSV profile refresh.\n");
} finally {
  await browser.close();
  await new Promise(resolveClose => server.close(resolveClose));
}
