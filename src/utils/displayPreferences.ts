/**
 * Same-tab change notification for the display preferences (theme, dashboard and report views, details and tours).
 * The browser `storage` event only fires in other tabs, so every setter dispatches this event and every hook instance
 * re-reads its values on it. Modelled on `notifyWorkloadStateChange` in `workloadPreferences.ts`.
 */
export const DISPLAY_PREFERENCES_EVENT = "pim-display-preferences-change";

export function notifyDisplayPreferencesChange(): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new Event(DISPLAY_PREFERENCES_EVENT));
}

/** Calls `listener` on each change in this tab. Returns the function that removes the listener. */
export function onDisplayPreferencesChange(listener: () => void): () => void {
    if (typeof window === "undefined") return () => undefined;
    window.addEventListener(DISPLAY_PREFERENCES_EVENT, listener);
    return () => window.removeEventListener(DISPLAY_PREFERENCES_EVENT, listener);
}
