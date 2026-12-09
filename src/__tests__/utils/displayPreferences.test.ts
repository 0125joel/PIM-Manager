import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DISPLAY_PREFERENCES_EVENT, notifyDisplayPreferencesChange, onDisplayPreferencesChange } from "@/utils/displayPreferences";

describe("display preference change event (same tab)", () => {
    beforeEach(() => {
        vi.stubGlobal("window", new EventTarget());
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("notify dispatches the named event on the window", () => {
        const seen: string[] = [];
        window.addEventListener(DISPLAY_PREFERENCES_EVENT, (event) => seen.push(event.type));
        notifyDisplayPreferencesChange();
        expect(seen).toEqual([DISPLAY_PREFERENCES_EVENT]);
    });

    it("the subscription is called on each change and stops after it is removed", () => {
        const listener = vi.fn();
        const unsubscribe = onDisplayPreferencesChange(listener);
        notifyDisplayPreferencesChange();
        notifyDisplayPreferencesChange();
        expect(listener).toHaveBeenCalledTimes(2);
        unsubscribe();
        notifyDisplayPreferencesChange();
        expect(listener).toHaveBeenCalledTimes(2);
    });

    it("does nothing without a window (server render)", () => {
        vi.stubGlobal("window", undefined);
        expect(() => notifyDisplayPreferencesChange()).not.toThrow();
        const unsubscribe = onDisplayPreferencesChange(() => undefined);
        expect(() => unsubscribe()).not.toThrow();
    });
});
