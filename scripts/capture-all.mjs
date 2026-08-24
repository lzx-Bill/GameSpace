import puppeteer from "puppeteer-core";
import path from "path";
import fs from "fs";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const OUTPUT_DIR = "C:\\Users\\Carlo\\.gemini\\antigravity-ide\\brain\\a5694973-658e-499c-89b6-018476d2af44\\screenshots";

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const PAGES_TO_CAPTURE = [
  { name: "01_arcade_dark_zh", url: "http://localhost:3091/#/games", theme: "dark", locale: "zh-CN" },
  { name: "02_arcade_light_zh", url: "http://localhost:3091/#/games", theme: "light", locale: "zh-CN" },
  { name: "03_arcade_light_en", url: "http://localhost:3091/#/games", theme: "light", locale: "en-US" },
  { name: "04_arcade_dark_en", url: "http://localhost:3091/#/games", theme: "dark", locale: "en-US" },
  { name: "05_2048_light_zh", url: "http://localhost:3091/#/games/2048", theme: "light", locale: "zh-CN" },
  { name: "06_2048_dark_zh", url: "http://localhost:3091/#/games/2048", theme: "dark", locale: "zh-CN" },
  { name: "07_2048_light_en", url: "http://localhost:3091/#/games/2048", theme: "light", locale: "en-US" },
  { name: "07b_2048_dark_en", url: "http://localhost:3091/#/games/2048", theme: "dark", locale: "en-US" },
  { name: "08_tetris_light_zh", url: "http://localhost:3091/#/games/tetris", theme: "light", locale: "zh-CN" },
  { name: "09_tetris_dark_zh", url: "http://localhost:3091/#/games/tetris", theme: "dark", locale: "zh-CN" },
  { name: "10_sudoku_light_zh", url: "http://localhost:3091/#/games/sudoku", theme: "light", locale: "zh-CN" },
  { name: "11_sudoku_dark_zh", url: "http://localhost:3091/#/games/sudoku", theme: "dark", locale: "zh-CN" },
  { name: "12_piano_tiles_light_zh", url: "http://localhost:3091/#/games/piano-tiles", theme: "light", locale: "zh-CN" },
  { name: "13_piano_tiles_dark_zh", url: "http://localhost:3091/#/games/piano-tiles", theme: "dark", locale: "zh-CN" },
  { name: "14_sokoban_light_zh", url: "http://localhost:3091/#/games/sokoban", theme: "light", locale: "zh-CN" },
  { name: "15_pacman_light_zh", url: "http://localhost:3091/#/games/pacman", theme: "light", locale: "zh-CN" },
  { name: "16_flappy_bird_light_zh", url: "http://localhost:3091/#/games/flappy-bird", theme: "light", locale: "zh-CN" },
  { name: "17_snake_light_zh", url: "http://localhost:3091/#/snake", theme: "light", locale: "zh-CN" },
  { name: "18_projects_light_zh", url: "http://localhost:3091/#/projects", theme: "light", locale: "zh-CN" },
  { name: "19_projects_dark_zh", url: "http://localhost:3091/#/projects", theme: "dark", locale: "zh-CN" },
  { name: "20_profile_light_zh", url: "http://localhost:3091/#/profile", theme: "light", locale: "zh-CN" },
  { name: "20b_profile_dark_zh", url: "http://localhost:3091/#/profile", theme: "dark", locale: "zh-CN" },
  { name: "21_login_light_zh", url: "http://localhost:3091/#/login", theme: "light", locale: "zh-CN" },
  { name: "22_login_dark_zh", url: "http://localhost:3091/#/login", theme: "dark", locale: "zh-CN" }
];

async function run() {
  console.log("Launching headless Chrome...");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--window-size=1440,900"]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // Initial dummy load to establish origin for localStorage
  await page.goto("http://localhost:3091/", { waitUntil: "domcontentloaded" });

  for (const item of PAGES_TO_CAPTURE) {
    console.log(`Capturing: ${item.name} (${item.theme}, ${item.locale}) -> ${item.url}`);
    
    // Set localStorage for this specific run
    await page.evaluate((theme, locale) => {
      localStorage.setItem("gamespace_theme", theme);
      localStorage.setItem("gamespace_locale", locale);
    }, item.theme, item.locale);

    // Navigate to URL and reload to ensure clean initialization
    await page.goto(item.url, { waitUntil: "networkidle0" });
    await page.reload({ waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 600)); // Allow react state & animations to settle

    const filePath = path.join(OUTPUT_DIR, `${item.name}.png`);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`Saved: ${filePath}`);
  }

  await browser.close();
  console.log("All screenshots captured successfully!");
}

run().catch((err) => {
  console.error("Screenshot capture failed:", err);
  process.exit(1);
});
