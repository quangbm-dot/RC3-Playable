// Dev-only: shows the interactive block (Ch4 "Go" scene) in all four playable themes on one screen.
// Open /choice-preview.html on the dev server. Not part of the production bundle.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { InteractiveBody, type ChoiceTheme } from "./components/ChoiceCard";
import { INTERACTIVE_STORY } from "./data/interactiveData";
import { buildChapterItems } from "./data/interactiveStory";

const THEMES: { theme: ChoiceTheme; title: string; bg: string; text: string; font: string }[] = [
  { theme: "A", title: "A · Dark", bg: "#000000", text: "#ffffff", font: "Georgia, serif" },
  { theme: "B", title: "B · White", bg: "#FFFFFF", text: "#000000", font: "Georgia, serif" },
  { theme: "C", title: "C · Cream", bg: "#F2EADD", text: "#000000", font: "Merriweather, Georgia, serif" },
  { theme: "D", title: "D · Reader app", bg: "#FFFFFF", text: "#1F1F1F", font: "Inter, system-ui, sans-serif" },
];

const NODE_ID = new URLSearchParams(window.location.search).get("node") ?? "c004.n1";
const node = INTERACTIVE_STORY.nodes.find((n) => n.id === NODE_ID)!;
const chapter = INTERACTIVE_STORY.chapters.find((c) => c.slug === node.at_slug)!;

function Column({ t }: { t: (typeof THEMES)[number] }) {
  // ?pick=0|1|2 pre-selects an option so each state can be inspected/screenshotted.
  const q = new URLSearchParams(window.location.search).get("pick");
  const [picked, setPicked] = useState<Record<string, string>>(
    q !== null && node.options[+q] ? { [NODE_ID]: node.options[+q].id } : {}
  );
  const all = buildChapterItems(chapter, INTERACTIVE_STORY.nodes, picked);
  const at = all.findIndex((i) => i.kind === "card" && i.node.id === NODE_ID);
  const items = all.slice(Math.max(0, at - 2), at + 9);

  return (
    <div style={{ background: t.bg, color: t.text, borderRadius: 14, padding: "14px 16px 24px", fontFamily: t.font, fontSize: 16, lineHeight: 1.6, textAlign: "justify" }}>
      <div style={{ font: "700 12px system-ui", letterSpacing: ".12em", opacity: 0.55, marginBottom: 10 }}>{t.title}</div>
      <InteractiveBody
        items={items}
        theme={t.theme}
        picked={picked}
        onPick={(n, optionId) => setPicked((p) => (p[n.id] ? p : { ...p, [n.id]: optionId }))}
        onLockedTap={() => console.log('[preview] locked option tapped -> would open store')}
        renderPara={(text, key, _i, extra) => (
          <p key={key} style={{ margin: "0 0 12px", ...extra?.style }} className={extra?.className}>
            {text}
          </p>
        )}
      />
    </div>
  );
}

function Preview() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12, padding: 12, minHeight: "100vh", boxSizing: "border-box" }}>
      {THEMES.map((t) => (
        <Column key={t.theme} t={t} />
      ))}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Preview />);
