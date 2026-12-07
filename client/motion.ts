import { useSyncExternalStore } from "react";
import type { Appearance } from "./appearance";
import { AccessibilityInfo } from "react-native";

// Keep one platform listener across all mounted pills, including split panes.
const motionListeners = new Set<() => void>();
let reducedMotion = true;
let releaseMotionListener: (() => void) | undefined;

function publishMotion(value: boolean) {
  if (reducedMotion === value) return;
  reducedMotion = value;
  for (const listener of motionListeners) listener();
}

function subscribeMotion(listener: () => void) {
  motionListeners.add(listener);
  if (motionListeners.size === 1) {
    let acceptInitial = true;
    const subscription = AccessibilityInfo.addEventListener("reduceMotionChanged", (value) => {
      acceptInitial = false;
      publishMotion(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(
      (value) => {
        if (acceptInitial) publishMotion(value);
        return undefined;
      },
      () => {
        /* Keep the static frame when the preference is unavailable. */
      },
    );
    releaseMotionListener = () => {
      acceptInitial = false;
      subscription?.remove();
      reducedMotion = true;
    };
  }
  return () => {
    motionListeners.delete(listener);
    if (motionListeners.size === 0) {
      releaseMotionListener?.();
      releaseMotionListener = undefined;
    }
  };
}

const getReducedMotion = () => reducedMotion;
export function usePlayback(playback: Appearance["playback"] | undefined, running = false) {
  const reduced = useSyncExternalStore(subscribeMotion, getReducedMotion, () => true);
  return (
    playback === "on" || (playback === "running" && running) || (playback === "system" && !reduced)
  );
}
