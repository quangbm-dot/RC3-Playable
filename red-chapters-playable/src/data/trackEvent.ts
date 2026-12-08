import { CONFIGS } from "./configs";

export type EventParams = Record<string, string | number | boolean | null | undefined>;

export interface PlayableEvent {
  name: string;
  /** ms since the playable loaded */
  t: number;
  params: EventParams;
}

declare global {
  interface Window {
    /** Every event fired so far (handy for QA: `window.__playableEvents` in the console). */
    __playableEvents?: PlayableEvent[];
    /**
     * Optional sink. Define `window.playableTrack = (name, params) => ...` before/after load (or inject it in
     * a network plugin) to forward the events to an analytics endpoint. Nothing is sent anywhere by default.
     */
    playableTrack?: (name: string, params: EventParams, event: PlayableEvent) => void;
  }
}

const startedAt = Date.now();

/**
 * Console log of every event. ON when the file is opened from disk (file://) or localhost, i.e. when QA tests it;
 * on the ad networks (https) it stays silent. Force it anywhere with `#events` at the end of the URL
 * or `localStorage.playableEvents = 1` (turn off a local page with `localStorage.playableEvents = 0`).
 */
function logToConsole(): boolean {
  try {
    const forced = window.localStorage.getItem("playableEvents");
    if (forced === "0") return false;
    if (forced === "1") return true;
    if (/(^|[#&?])events($|[&=])/.test(window.location.hash + window.location.search)) return true;
    return window.location.protocol === "file:" || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);
  } catch {
    return false;
  }
}

/**
 * AppLovin only accepts its predefined events (no custom ones), each reported once. Reading the story is
 * mapped onto its funnel: read 25 / 50 / 75 % = CHALLENGE_PASS_25 / 50 / 75, read to the end = CHALLENGE_SOLVED.
 * (CHALLENGE_FAILED is never sent.) Calls are guarded: only AppLovin's SDK defines window.ALPlayableAnalytics.
 */
const alSent = new Set<string>();
function alTrack(name: string) {
  if (!CONFIGS.Analytics.appLovinPlayableAnalytics || alSent.has(name)) return;
  const al = (window as unknown as { ALPlayableAnalytics?: { trackEvent?: (n: string) => void } }).ALPlayableAnalytics;
  if (al && typeof al.trackEvent === "function") {
    alSent.add(name);
    al.trackEvent(name);
  }
}
function forwardToAppLovin(name: string, params: EventParams) {
  alTrack("DISPLAYED"); // required first event; retried here in case the SDK object appeared after load
  if (name === "playable_ready") return;
  if (name === "first_touch") alTrack("CHALLENGE_STARTED");
  else if (name === "read_progress") {
    const pct = Number(params.pct);
    if (pct >= 25) alTrack("CHALLENGE_PASS_25");
    if (pct >= 50) alTrack("CHALLENGE_PASS_50");
    if (pct >= 75) alTrack("CHALLENGE_PASS_75");
    if (pct >= 100) alTrack("CHALLENGE_SOLVED");
  } else if (name === "endcard_shown") alTrack("ENDCARD_SHOWN");
  else if (name === "cta_click") alTrack("CTA_CLICKED");
}
/** Params added to every event (story, type, format), set once by the reading tracker. */
let baseParams: EventParams = {};

export function setEventBase(params: EventParams) {
  baseParams = { ...baseParams, ...params };
}

/**
 * Records a playable event: pushes it to `window.__playableEvents`, fires a `playable:event` DOM event and
 * calls `window.playableTrack` when the page defines one. Never throws.
 */
export function trackEvent(name: string, params: EventParams = {}) {
  try {
    const event: PlayableEvent = { name, t: Date.now() - startedAt, params: { ...baseParams, ...params } };
    (window.__playableEvents ||= []).push(event);
    if (CONFIGS.Dev.isDebug || logToConsole()) console.log(`[event] ${name} +${event.t}ms`, JSON.stringify(event.params));
    window.dispatchEvent(new CustomEvent("playable:event", { detail: event }));
    forwardToAppLovin(name, event.params);
    if (typeof window.playableTrack === "function") window.playableTrack(name, event.params, event);
  } catch {
    /* tracking must never break the playable */
  }
}
