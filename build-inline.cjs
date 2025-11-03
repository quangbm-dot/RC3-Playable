/**
 * build-inline.cjs — Multi-story playable build inliner (final version)
 * Usage:
 *   node build-inline.cjs unity ./dist/ahihi
 *   node build-inline.cjs tiktok ./dist/ahehe
 *
 * Nếu không truyền path, mặc định là ./dist/
 */

const fs = require("fs");
const path = require("path");

// === ARGUMENTS ===
const args = process.argv.slice(2);
const adsNetwork = args[0] || "google";
const buildPathReact = args[1] || "./dist/"; // 🟢 thư mục dist/story cụ thể
const buildPathTarget = "./build/";
const pluginDir = "./plugin-ads/";

// === SDK PATHS ===
const paths = {
  exiapi: `${pluginDir}/exitapi.js`,
  dapi: `${pluginDir}/dapi.js`,
  fixmraid: `${pluginDir}/fixmraid.js`,
  mindwork: `${pluginDir}/mindworkapi.js`,
  tiktok: `${pluginDir}/playable-sdk.js`,
  ironsource: `${pluginDir}/ironsource_api.js`,
};

// === MAIN ENTRY ===
(async function main() {
  console.log(`📦 Building inline HTML for ads network: ${adsNetwork}`);
  console.log(`📂 Scanning folder: ${buildPathReact}\n`);

  if (!fs.existsSync(buildPathReact)) {
    console.log(`❌ Folder not found: ${buildPathReact}`);
    process.exit(1);
  }

  if (!fs.existsSync(buildPathTarget)) {
    fs.mkdirSync(buildPathTarget, { recursive: true });
  }

  // 🔍 Tìm toàn bộ .html trong thư mục dist/story hiện tại
  const htmlFiles = findAllHtmlFiles(buildPathReact);

  if (!htmlFiles.length) {
    console.log("❌ No HTML files found.");
    return;
  }

  console.log(`Found ${htmlFiles.length} HTML files:`);
  htmlFiles.forEach((f) => console.log(" -", f));
  console.log();

  for (const filePath of htmlFiles) {
    const storyFolder = path.basename(path.dirname(filePath));
    const storyName = path.basename(filePath, ".html");
    const outputPath = path.join(buildPathTarget, `${storyFolder}_${adsNetwork}.html`);

    console.log(`🧩 Processing ${storyFolder}/${storyName}.html`);

    let html = await fs.promises.readFile(filePath, "utf8");

    // 🧹 Clean up <link ... />
    html = html.replace(/<link(.+?)\/>/gs, "");

    // 🔤 Ensure charset & viewport
    html = html.replace(
      /<meta\s+charset=["'][^"']*["']\s*\/?>/gi,
      '<meta charset="UTF-8" />'
    );
    if (html.match(/<meta\s+name=["']viewport["'][^>]*>/i)) {
      html = html.replace(
        /<meta\s+name=["']viewport["'][^>]*>/i,
        `<meta name="viewport" content="width=device-width,user-scalable=no,initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0"/>`
      );
    } else {
      html = html.replace(
        /(<meta\s+charset=["'][^"']*["']\s*\/?>)/i,
        `$1\n<meta name="viewport" content="width=device-width,user-scalable=no,initial-scale=1.0,minimum-scale=1.0,maximum-scale=1.0"/>`
      );
    }

    // 🧩 Add ad network scripts
    if (adsNetwork === "google") {
      console.log(`   + Google ExitAPI`);
      html = await addScript(html, paths.exiapi);
    }

    if (adsNetwork === "ironsource") {
      console.log(`   + IronSource DAPI & ironsource_api`);
      html = await addScript(html, paths.dapi);
      html = await addScript(html, paths.ironsource);
    }

    if (adsNetwork === "unity" || adsNetwork === "applovin") {
      console.log(`   + Fix MRAID for ${adsNetwork}`);
      html = await addScript(html, paths.fixmraid);
    }

    if (adsNetwork === "mindwork") {
      console.log(`   + MindworkAPI`);
      html = await addScript(html, paths.mindwork);
    }

    if (adsNetwork === "tiktok") {
      console.log(`   + TikTok SDK`);
      html = await addScript(html, paths.tiktok, "body");
    }

    // 🧠 Inject playable wrapper
    html = await addInlineScript(
      html,
      `${injectCustomScript.toString()};injectCustomScript();`,
      "body"
    );

    html = html.replace(/<\/script><script>/g, ";");

    await fs.promises.writeFile(outputPath, html, "utf8");
    console.log(`✅ Created: ${outputPath}\n`);
  }

  console.log("🎉 All stories processed successfully!\n");
})();

// === HELPERS ===
function findAllHtmlFiles(dir) {
  const results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results.push(...findAllHtmlFiles(filePath)); // recursive
    } else if (file.endsWith(".html")) {
      results.push(filePath);
    }
  }
  return results;
}

async function addScript(html, scriptPath, tag = "head") {
  if (!fs.existsSync(scriptPath)) return html;
  const content = await fs.promises.readFile(scriptPath, "utf8");
  return addInlineScript(html, content, tag);
}

async function addInlineScript(html, scriptContent, tag = "head") {
  const lastIndex = html.lastIndexOf(`</${tag}>`);
  if (lastIndex === -1)
    return html + `<script>${scriptContent}</script>`;
  return (
    html.substring(0, lastIndex) +
    `<script>${scriptContent}</script>` +
    html.substring(lastIndex)
  );
}

// === CUSTOM SCRIPT INJECTION ===
function injectCustomScript() {
  setTimeout(window.boot, 1);
  window.CustomCreateScript = function () {
    var s = document.createElement("script");
    s.removeEventListener = function () { };
    s.addEventListener = function (eventName, cb) {
      this.src = "";
      if (eventName === "load") setTimeout(() => cb && cb(), 10);
    };
    return s;
  };
  var x = (window.CustomXMLHttpRequest = function () { });
  x.prototype.send = function () { };
  x.prototype.open = function (method, url) {
    const self = this;
    this.status = 200;
    this.url = url;
    this.isloaded = true;
    const json = url.match(/\.(json)(\?.+)?$/);
    const img = url.match(/\.(jpe?g|png|svg|bmp|gif)(\?.+)?$/);
    const aud = url.match(/\.(wav|mp3|ogg)(\?.+)?$/);
    if (json) this.response = atob(window.bundleAsset[url]);
    else if (img) {
      this.isloaded = false;
      fetch(window.bundleAsset[url])
        .then((r) => r.blob())
        .then((r) => {
          self.response = r;
          self.onload && self.onload();
        });
    } else if (aud)
      this.response = Uint8Array.from(atob(window.bundleAsset[url]), (c) =>
        c.charCodeAt(0)
      ).buffer;
  };
  x.prototype.setRequestHeader = function () { };
  x.prototype.send = function () {
    this.isloaded && this.onload && this.onload();
  };
}
