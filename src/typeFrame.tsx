// Dev-only: renders ONE playable type exactly as the real app does, without touching App.tsx.
// Used inside the iframes of /all-types-preview.html.
//   ?type=A|B|C|D        which view
//   ?chapters=3|5        story format (first 3 / first 5 chapters, with that format's interactives)
//   ?focus=card          scroll to the first interactive card after load
//   ?autopick=1          then tap the 2nd option of that card (shows the "Your version" state)
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { CONFIGS } from "./data/configs";
import { MockData } from "./mockData";
import { INTERACTIVE_STORY } from "./data/interactiveData";
import { StorySelection } from "./components/StorySelection";
import openLinkApp from "./data/openLinkApp";
import { Provider } from "./provider/Provider";
import { DarkModeProvider } from "./provider/DarkModeProvider";

const params = new URLSearchParams(window.location.search);
const type = (["A", "B", "C", "D", "L"].includes(params.get("type") ?? "") ? params.get("type") : "A") as "A" | "B" | "C" | "D" | "L";
const chapterCount = params.get("chapters") === "3" ? 3 : 5;
// ?boxImages=1 -> preview the interactive boxes WITH header images (default: none)
if (params.get("boxImages") === "1") CONFIGS.Interactive.showBoxImages = true;

// Mirror the real 3-chapter build: only the first 3 chapters and their interactive nodes.
const slugs = new Set(INTERACTIVE_STORY.chapters.slice(0, chapterCount).map((c) => c.slug));
INTERACTIVE_STORY.chapters.splice(chapterCount);
INTERACTIVE_STORY.nodes.splice(0, INTERACTIVE_STORY.nodes.length, ...INTERACTIVE_STORY.nodes.filter((n) => slugs.has(n.at_slug)));

type Sliceable = { chapterHeaders?: string[]; contentEachChapter?: string[]; storyDataInApp?: string[] };
const data = {
  ...MockData,
  stories: MockData.stories.map((s) => {
    const x = s as unknown as Sliceable;
    return {
      ...s,
      chapterHeaders: x.chapterHeaders?.slice(0, chapterCount),
      contentEachChapter: x.contentEachChapter?.slice(0, chapterCount),
      storyDataInApp: x.storyDataInApp?.slice(0, chapterCount),
    };
  }),
};

document.documentElement.setAttribute("data-font", CONFIGS.Layout.Font.Merriweather ? "merriweather" : "default");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider>
      <DarkModeProvider>
        <StorySelection
          data={data as typeof MockData}
          typeOverride={type}
          // Same as production: plain browsers fall back to alert("Open Link App"), ad networks open the store.
          onCallToAction={() => {
            console.log(`[preview] CTA (type ${type}) -> openLinkApp()`);
            openLinkApp();
          }}
        />
      </DarkModeProvider>
    </Provider>
  </StrictMode>
);

if (params.get("focus") === "card") {
  window.setTimeout(() => {
    const options = [...document.querySelectorAll<HTMLButtonElement>("button")].filter(
      (b) => /^[123]/.test((b.textContent ?? "").trim()) && (b.textContent ?? "").includes("›")
    );
    if (!options.length) return;
    options[0].scrollIntoView({ block: "center" });
    if (params.get("autopick") === "1") window.setTimeout(() => options[1]?.click(), 500);
  }, 1200);
}
