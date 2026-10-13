import { useCallback, useMemo, useRef, useState } from "react";
import type { Story } from "../types";
import { INTERACTIVE_STORY } from "../data/interactiveData";
import { buildChapterItems, type BodyItem } from "../data/interactiveStory";

interface Options {
  /**
   * Show at most this many interactive cards (the first N in story order). When set, answering
   * the last one flips `ended`, which hosts use to show the end card.
   */
  maxInteractives?: number;
}

/**
 * Interactive layer for a story: which option the reader picked per node, and the
 * chapter laid out as paragraphs + cards + the reader's variant text.
 * Only active when the current story is the one the interactive data was built for.
 */
export function useInteractiveStory(story: Story, options: Options = {}) {
  const { maxInteractives } = options;
  const slug = (story as unknown as { storyDataInApp?: string[] }).storyDataInApp?.[0]?.split(":")[0];
  const enabled = slug === INTERACTIVE_STORY.slug;

  const nodes = useMemo(
    () => (maxInteractives ? INTERACTIVE_STORY.nodes.slice(0, maxInteractives) : INTERACTIVE_STORY.nodes),
    [maxInteractives]
  );

  const [picked, setPicked] = useState<Record<string, string>>({});
  const decidedNodes = useRef(new Set<string>());

  /**
   * Records the reader's choice for a card (one choice per card: the other options get
   * locked). Choosing is unlimited and never opens the store; only a locked option does.
   */
  const pick = useCallback((nodeId: string, optionId: string) => {
    if (decidedNodes.current.has(nodeId)) return;
    decidedNodes.current.add(nodeId);
    setPicked((prev) => ({ ...prev, [nodeId]: optionId }));
  }, []);

  /** True when chapter `ci` of the story has interactive-ready paragraphs. */
  const has = (ci: number) => enabled && !!INTERACTIVE_STORY.chapters[ci];

  const itemsFor = (ci: number): BodyItem[] =>
    has(ci) ? buildChapterItems(INTERACTIVE_STORY.chapters[ci], nodes, picked) : [];

  // The story is read in order: chapters after the first still-undecided card stay hidden.
  const lockedChapter = (() => {
    if (!enabled) return -1;
    const open = nodes.find((n) => picked[n.id] === undefined);
    return open ? INTERACTIVE_STORY.chapters.findIndex((c) => c.slug === open.at_slug) : -1;
  })();

  const chapterHidden = (ci: number) => lockedChapter !== -1 && ci > lockedChapter;

  // The reader answered the last allowed card -> the experience is over.
  const ended = enabled && !!maxInteractives && nodes.length > 0 && picked[nodes[nodes.length - 1].id] !== undefined;

  // The last allowed card: answering it ends the experience (no scrolling on, end card at once).
  const finalNodeId = maxInteractives && nodes.length ? nodes[nodes.length - 1].id : undefined;

  return { has, itemsFor, picked, pick, chapterHidden, ended, finalNodeId };
}

export type InteractiveStoryApi = ReturnType<typeof useInteractiveStory>;
