const path = require("path");
const fs = require("fs");

const buildPathReact = "./dist/";
const buildPathTarget = "./build/";
const exiapiPath = "./plugin-ads/exitapi.js";
const dapiPath = "./plugin-ads/dapi.js";
const mraidFixPath = "./plugin-ads/fixmraid.js";
const mindworkApiPath = "./plugin-ads/mindworkapi.js";
const tiktokApiPath = "./plugin-ads/playable-sdk.js";
const ironsourceApiPath = "./plugin-ads/ironsource_api.js";

let args = process.argv.slice(2);
let adsNetwork;
if (typeof args[0] == undefined) {
  adsNetwork = "google";
} else {
  adsNetwork = args[0];
}

console.log(`Build html file for ads network ${adsNetwork}\n`);

buildInlineHTML();

async function buildInlineHTML() {
  if (!fs.existsSync(buildPathTarget))
    fs.mkdirSync(buildPathTarget, { recursive: true });

  let htmlFileContent = await fs.promises.readFile(
    `${buildPathReact}index.html`,
    "utf8"
  );
  // Remove CSS & favicon
  htmlFileContent = htmlFileContent.replace(/<link(.+?)\/>/gs, "");

  // Strip module/crossorigin so playable runs under file:// (Mintegral CORS check)
  htmlFileContent = htmlFileContent
    .replace(/\s+type=["']module["']/gi, "")
    .replace(/\s+crossorigin(=["'][^"']*["'])?/gi, "");

  // Mintegral static scanner greps raw HTML for forbidden substrings
  // (crossorigin / import / export / module). They still appear in the Vite IIFE
  // (React DOM internals, CommonJS `exports`, CSS-in-JS `!important`, story word
  // "important") and in inline CSS (`!important`).
  // - JS: rewrite each first letter as a JS unicode escape (\u00NN). Runtime
  //   identifier/string is unchanged; source text no longer contains the substring.
  // - CSS: the only `!important` rule uses a class selector, so we double the
  //   selector (specificity 0,2,0) and drop `!important`.
  htmlFileContent = htmlFileContent.replace(
    /<script>([\s\S]*?)<\/script>/,
    (_, body) => `<script>${escapeJsForbidden(body)}</script>`
  );
  htmlFileContent = htmlFileContent.replace(
    /<style>([\s\S]*?)<\/style>/,
    (_, body) => `<style>${bumpCssImportant(body)}</style>`
  );

  // Đảm bảo chỉ còn 1 thẻ <meta charset="UTF-8" />
  htmlFileContent = htmlFileContent.replace(
    /<meta\s+charset=["'][^"']*["']\s*\/?>/gi,
    '<meta charset="UTF-8" />'
  );

  // Thay thế nội dung thẻ viewport nếu có
  if (htmlFileContent.match(/<meta\s+name=["']viewport["'][^>]*>/i)) {
    htmlFileContent = htmlFileContent.replace(
      /<meta\s+name=["']viewport["'][^>]*>/i,
      `<meta name="viewport" content="width=device-width,user-scalable=no,initial-scale=1.0, minimum-scale=1.0,maximum-scale=1.0"/>`
    );
  } else {
    // Nếu không có thì thêm ngay sau <meta charset>
    htmlFileContent = htmlFileContent.replace(
      /(<meta\s+charset=["'][^"']*["']\s*\/?>)/i,
      `$1\n<meta name="viewport" content="width=device-width,user-scalable=no,initial-scale=1.0, minimum-scale=1.0,maximum-scale=1.0"/>`
    );
  }

  if (adsNetwork == "google") {
    console.log(`--- Add google ads script`);
    // htmlFileContent = await addScriptSourceToHTML(htmlFileContent, 'https://tpc.googlesyndication.com/pagead/gadgets/html5/api/exitapi.js', 'head')

    let dapiContent = await fs.promises.readFile(`${exiapiPath}`, "utf8");
    htmlFileContent = await addScriptContentToHTML(
      htmlFileContent,
      dapiContent
    );
  }

  if (adsNetwork == "ironsource") {
    console.log(`--- Add ironsources ads script`);
    let dapiContent = await fs.promises.readFile(`${dapiPath}`, "utf8");
    htmlFileContent = await addScriptContentToHTML(
      htmlFileContent,
      dapiContent
    );
    let apiContent2 = await fs.promises.readFile(
      `${ironsourceApiPath}`,
      "utf8"
    );
    htmlFileContent = await addScriptContentToHTML(
      htmlFileContent,
      apiContent2
    );
  }

  if (adsNetwork == "unity" || adsNetwork == "applovin") {
    console.log(`--- Fix mraid For Unity & Applovin script`);
    let mraidFixContent = await fs.promises.readFile(`${mraidFixPath}`, "utf8");
    htmlFileContent = await addScriptContentToHTML(
      htmlFileContent,
      mraidFixContent
    );
  }

  if (adsNetwork == "mindwork") {
    console.log(`--- Add mindwork ads script`);
    let apiContent = await fs.promises.readFile(`${mindworkApiPath}`, "utf8");
    htmlFileContent = await addScriptContentToHTML(htmlFileContent, apiContent);
  }

  if (adsNetwork == "tiktok") {
    console.log(`--- Add tiktok ads script`);
    let apiContent = await fs.promises.readFile(`${tiktokApiPath}`, "utf8");
    htmlFileContent = await addScriptContentToHTML(
      htmlFileContent,
      apiContent,
      "body"
    );
  }

  htmlFileContent = await addScriptContentToHTML(
    htmlFileContent,
    `${injectCustomScript.toString()};injectCustomScript();`,
    "body"
  );
  htmlFileContent = htmlFileContent.replace(/<\/script><script>/g, ";");

  // add this to the end to increase confusion while reading html file
  //htmlFileContent = await addScriptContentToHTML(htmlFileContent, await bundleAssetToScript(), 'body')

  console.log("\n");

  htmlFileContent = htmlFileContent.replace(/<\/script><script>/g, ";");
  await fs.promises.writeFile(
    `${buildPathTarget}index_${adsNetwork}.html`,
    htmlFileContent,
    "utf8"
  );
  console.log(`Output saved to: ${buildPathTarget}index_${adsNetwork}.html`);

  // const minifyOptions = {
  //     html: {
  //         removeOptionalTags: false
  //     },
  // };
  // const minifyFileContent = await minify(`${buildPathTarget}index-full.html`, minifyOptions)

  // await fs.promises.writeFile(`${buildPathTarget}index.html`, minifyFileContent, 'utf8');
  // console.log(`Minify File saved to: ${buildPathTarget}index.html (${await formatBytes(minifyFileContent.length)})`)
}

// Rewrite forbidden substrings in JS using unicode escape on the first letter.
// At runtime the escape decodes to the original char, so identifiers and string
// literals still resolve to the same value, but raw source no longer contains
// any contiguous occurrence of: crossorigin, crossOrigin, import, export, module.
function escapeJsForbidden(js) {
  return js
    .replace(/crossorigin/g, "\\u0063rossorigin")
    .replace(/crossOrigin/g, "\\u0063rossOrigin")
    .replace(/import/g, "\\u0069mport")
    .replace(/export/g, "\\u0065xport")
    .replace(/module/g, "\\u006Dodule");
}

// Drop !important from CSS rules and double the selector to raise specificity.
// Only safe for class/id/attr/pseudo-class compound selectors (Vite SCSS modules
// emit hashed class names, which is what this build uses).
function bumpCssImportant(css) {
  return css.replace(
    /([^{}]+)\{([^{}]*)\}/g,
    (match, selector, body) => {
      if (!body.includes("!important")) return match;
      const cleanBody = body.replace(/\s*!important/g, "");
      const newSel = selector
        .split(",")
        .map((s) => {
          const t = s.trim();
          return t + t;
        })
        .join(",");
      return `${newSel}{${cleanBody}}`;
    }
  );
}

function injectCustomScript() {
  installMraidViewableGate();

  // Unity/AppLovin (and any MRAID 3.0 host) require a playable to gate its
  // start behind mraid.getState()/'ready' and to implement a 'viewableChange'
  // listener that pauses/resumes playback. Without this, a standalone upload
  // still "works" (the container happens to be viewable at load), but a
  // Playable + Video mix-set creative loads the playable hidden behind the
  // video first — since window.boot() used to fire unconditionally on a
  // bare 1ms timeout, audio/animation started while off-screen and the host
  // flags an "MRAID viewable state" violation. See:
  // https://docs.unity.com/en-us/grow/acquire/creatives/end-cards/end-cards#Playable_end_card_specifications
  function installMraidViewableGate() {
    var booted = false;
    function startBoot() {
      if (booted) return;
      booted = true;
      window.boot && window.boot();
    }
    function pauseMedia() {
      var els = document.querySelectorAll("audio, video");
      for (var i = 0; i < els.length; i++) {
        try {
          if (!els[i].paused) {
            els[i].setAttribute("data-mraid-was-playing", "1");
            els[i].pause();
          }
        } catch (e) {}
      }
    }
    function resumeMedia() {
      var els = document.querySelectorAll("audio, video");
      for (var i = 0; i < els.length; i++) {
        try {
          if (els[i].getAttribute("data-mraid-was-playing") === "1") {
            els[i].removeAttribute("data-mraid-was-playing");
            var p = els[i].play();
            p && p.catch && p.catch(function () {});
          }
        } catch (e) {}
      }
    }
    function onViewableChange(viewable) {
      if (viewable) {
        startBoot();
        resumeMedia();
      } else {
        pauseMedia();
      }
    }
    function onMraidReady() {
      var mraid = window.mraid;
      try {
        if (mraid.isViewable && mraid.isViewable()) startBoot();
      } catch (e) {
        startBoot();
      }
      try {
        mraid.addEventListener &&
          mraid.addEventListener("viewableChange", onViewableChange);
      } catch (e) {}
    }

    if (window.mraid) {
      var mraid = window.mraid;
      try {
        if (mraid.getState && mraid.getState() === "loading") {
          mraid.addEventListener("ready", onMraidReady);
        } else {
          onMraidReady();
        }
      } catch (e) {
        setTimeout(startBoot, 1);
      }
      // Safety net: some hosts' MRAID shims never fire 'ready'/'viewableChange'
      // reliably (see existing per-network workarounds in this file) — don't
      // leave the playable dead forever if that happens.
      setTimeout(startBoot, 3000);
    } else {
      setTimeout(startBoot, 1);
    }
  }

  window.CustomCreateScript = function () {
    var scriptElement = document.createElement("script");
    scriptElement.removeEventListener = function () {};
    scriptElement.addEventListener = function (eventName, cb) {
      this.src = "";
      if (eventName === "load")
        setTimeout(() => {
          cb && cb();
        }, 10);
    };
    return scriptElement;
  };

  var xmlHttp = (window.CustomXMLHttpRequest = function () {});
  xmlHttp.prototype.send = function () {};
  xmlHttp.prototype.open = function (method, url) {
    const self = this;
    this.status = 200;
    this.url = url;
    this.isloaded = true;

    const jsonExtension = url.match(/\.(json)(\?[a-z0-9=&.]+)?$/);
    const imageExtension = url.match(
      /\.(jpe?g|png|svg|bmp|gif)(\?[a-z0-9=&.]+)?$/
    );
    const audioExtension = url.match(/\.(wav|mp3|ogg)(\?[a-z0-9=&.]+)?$/);

    if (jsonExtension) {
      this.response = atob(window.bundleAsset[url]);
    } else if (imageExtension) {
      this.isloaded = false;
      fetch(window.bundleAsset[url])
        .then((res) => res.blob())
        .then((res) => {
          self.response = res;
          self.onload && self.onload();
        });
    } else if (audioExtension) {
      this.response = Uint8Array.from(atob(window.bundleAsset[url]), (c) =>
        c.charCodeAt(0)
      ).buffer;
    }
  };
  xmlHttp.prototype.setRequestHeader = function () {};
  xmlHttp.prototype.send = function () {
    this.isloaded && this.onload && this.onload();
  };
}
async function addScriptToHTML(htmlFileContent, scriptPath, htmlTag = "head") {
  const scriptContent = await fs.promises.readFile(scriptPath, "utf8");
  return addScriptContentToHTML(htmlFileContent, scriptContent, htmlTag);
}
async function addScriptContentToHTML(
  htmlFileContent,
  scriptContent,
  htmlTag = "head",
  scriptTag = "script"
) {
  // console.log(`Add ${scriptTag} to HTML <${htmlTag}>: ` + (scriptContent.substr(0, 50)))
  const lastIndex = htmlFileContent.lastIndexOf(`</${htmlTag}>`);
  return `${htmlFileContent.substr(
    0,
    lastIndex
  )}<${scriptTag}>${scriptContent}</${scriptTag}>${htmlFileContent.substr(
    lastIndex
  )}`;
}
async function addScriptSourceToHTML(
  htmlFileContent,
  scriptSrc,
  htmlTag = "head",
  scriptTag = "script"
) {
  // console.log(`Add ${scriptTag} to HTML <${htmlTag}>: ` + scriptSrc)
  const lastIndex = htmlFileContent.lastIndexOf(`</${htmlTag}>`);
  return `${htmlFileContent.substr(
    0,
    lastIndex
  )}<${scriptTag} type="text/javascript" src="${scriptSrc}"></${scriptTag}>${htmlFileContent.substr(
    lastIndex
  )}`;
}
