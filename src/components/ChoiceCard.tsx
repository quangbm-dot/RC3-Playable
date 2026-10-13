import clsx from "clsx";
import { Fragment, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { INTERACTIVE_STORY } from "../data/interactiveData";
import type { InteractiveNode } from "../data/interactiveTypes";
import type { BodyItem } from "../data/interactiveStory";
import { INTERACTIVE_BANNERS } from "../data/interactiveBanners";
import { CONFIGS } from "../data/configs";
import styles from "./ChoiceCard.module.scss";

export type ChoiceTheme = "A" | "B" | "C" | "D" | "L";

/** Paragraphs after an undecided card that stay visible (blurred) as a teaser; the rest is hidden. */
const TEASER_ITEMS = 5;

interface ChoiceCardProps {
  node: InteractiveNode;
  theme: ChoiceTheme;
  pickedId?: string;
  onPick: (node: InteractiveNode, optionId: string) => void;
  /** Tap on one of the locked (not chosen) options after the reader has decided. */
  onLockedTap: (node: InteractiveNode, optionId: string) => void;
  /** The last card of the experience: answering it must NOT scroll the page (the end card takes over). */
  isFinal?: boolean;
}

/** Slow, eased scroll (browser `behavior: "smooth"` is too quick). Stops if the reader touches the page. */
function slowScrollTo(targetY: number, minMs = 1200, maxMs = 2000) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  if (Math.abs(distance) < 4) return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    window.scrollTo(0, targetY);
    return;
  }

  const duration = Math.min(maxMs, Math.max(minMs, Math.abs(distance) * 2.4));
  const startTime = performance.now();
  let raf = 0;
  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // easeInOutCubic

  const stop = () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + distance * ease(progress));
    if (progress < 1) raf = requestAnimationFrame(step);
    else stop();
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  raf = requestAnimationFrame(step);
}

const LockIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

// Plain <div>s on purpose: parent views style descendant `p` tags.
export function ChoiceCard({ node, theme, pickedId, onPick, onLockedTap, isFinal }: ChoiceCardProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  // After a choice, bring the story text that follows the card to the upper part of the screen
  // so the reader is not left staring at the card (the sticky header/CTA would cover it otherwise).
  const scrollToNextText = () => {
    window.setTimeout(() => {
      const target = rootRef.current?.parentElement?.nextElementSibling as HTMLElement | null | undefined;
      if (!target) return;
      const offset = Math.max(110, window.innerHeight * 0.2);
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      slowScrollTo(Math.max(0, top));
    }, 90);
  };
  const decided = pickedId !== undefined;
  // Every card has the same look and its own scene image (if one exists for this node).
  const banner = CONFIGS.Interactive.showBoxImages ? INTERACTIVE_BANNERS[node.id] : undefined;

  return (
    <div ref={rootRef} className={clsx(styles.frame, styles[`theme${theme}`])}>
      <span className={styles.spin} aria-hidden />
      <div className={styles.card}>
        {banner && (
          <div className={styles.banner} aria-hidden>
            <img src={banner} alt="" />
          </div>
        )}
        <div className={styles.content}>

        <div className={styles.prompt}>{node.prompt}</div>

        <div className={styles.options}>
          {node.options.map((opt, i) => {
            const isPicked = pickedId === opt.id;
            const locked = decided && !isPicked;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (locked) onLockedTap(node, opt.id);
                  else if (!decided) {
                    onPick(node, opt.id);
                    if (!isFinal) scrollToNextText();
                  }
                }}
                className={clsx(styles.option, isPicked && styles.picked, locked && styles.locked)}
              >
                <span className={styles.num}>{isPicked ? <CheckIcon /> : i + 1}</span>
                <span>{opt.label}</span>
                <span className={styles.arrow} aria-hidden>
                  {locked ? <LockIcon /> : "›"}
                </span>
              </button>
            );
          })}
        </div>

        <div className={styles.hint}>
          {decided ? "Other paths locked — tap to unlock in the app" : "Choose to continue the story"}
        </div>
        </div>
      </div>
    </div>
  );
}

export interface RenderParaExtra {
  className?: string;
  style?: CSSProperties;
}

interface InteractiveBodyProps {
  items: BodyItem[];
  theme: ChoiceTheme;
  picked: Record<string, string>;
  onPick: (node: InteractiveNode, optionId: string) => void;
  /** Tap on a locked option (after the reader decided) — hosts open the store. */
  onLockedTap: (node: InteractiveNode, optionId: string) => void;
  /** Id of the last allowed card (see useInteractiveStory.finalNodeId). */
  finalNodeId?: string;
  /** The host view renders one paragraph with its own typography. */
  renderPara: (text: string, key: string, index: number, extra?: RenderParaExtra) => ReactNode;
}

/**
 * Renders a chapter's story paragraphs, choice cards and the reader's variant text.
 * Everything after the first still-undecided card is blurred (and, past a short teaser,
 * hidden) until the reader picks, so the story is read in order from the start.
 */
export function InteractiveBody({ items, theme, picked, onPick, onLockedTap, finalNodeId, renderPara }: InteractiveBodyProps) {
  const firstCard = items.findIndex((i) => i.kind === "card");
  const lockAt = items.findIndex((i) => i.kind === "card" && picked[i.node.id] === undefined);
  // The first card of the story blurs hard; later (compact) cards blur gently.
  const lockItem = lockAt !== -1 ? items[lockAt] : undefined;
  const softBlur =
    lockItem?.kind === "card" && INTERACTIVE_STORY.nodes.findIndex((n) => n.id === lockItem.node.id) > 0;

  let paraIndex = 0;
  let behindLock = 0;
  let sealed = false;
  // The blurred teaser behind the undecided card is collected here and rendered inside one short
  // box (about 14% of the screen), so the reader can never scroll the card far out of view.
  const teaser: ReactNode[] = [];

  const body = items.map((item, idx) => {
      const afterLock = lockAt !== -1 && idx > lockAt;
      if (afterLock) {
        // Only a few story paragraphs are teased (blurred); a following card seals the rest.
        if (sealed || item.kind === "card") {
          sealed = true;
          return null;
        }
        behindLock += 1;
        if (behindLock > TEASER_ITEMS) {
          sealed = true;
          return null;
        }
      }
      const gateClass = clsx(
        firstCard !== -1 && idx > firstCard && styles.gated,
        afterLock && (softBlur ? styles.blurredSoft : styles.blurred)
      );

      if (item.kind === "para") {
        const para = renderPara(item.text, item.key, paraIndex++, gateClass ? { className: gateClass } : undefined);
        if (afterLock) {
          teaser.push(para);
          return null;
        }
        return para;
      }

      if (item.kind === "card") {
        const card = (
          <ChoiceCard
            node={item.node}
            theme={theme}
            pickedId={picked[item.node.id]}
            onPick={onPick}
            onLockedTap={onLockedTap}
            isFinal={item.node.id === finalNodeId}
          />
        );
        return afterLock ? (
          <div key={item.key} className={gateClass}>
            {card}
          </div>
        ) : (
          <div key={item.key}>{card}</div>
        );
      }

      // variant: the picked option's text, written into the story like normal paragraphs
      return (
        <Fragment key={item.key}>
          {item.paras.map((text, i) =>
            renderPara(text, `${item.key}-${i}`, paraIndex++, {
              className: styles.variantPara,
              style: { animationDelay: `${0.1 + i * 0.3}s` },
            })
          )}
        </Fragment>
      );
  });

  return (
    <>
      {body}
      {teaser.length > 0 && <div className={styles.teaser}>{teaser}</div>}
    </>
  );
}
