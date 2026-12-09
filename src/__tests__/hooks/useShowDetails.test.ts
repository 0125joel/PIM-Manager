import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { writeDetailsPreference } from "@/utils/detailsPreference";
import { notifyDisplayPreferencesChange } from "@/utils/displayPreferences";
import { useShowDetails } from "@/hooks/useShowDetails";
import { renderHook } from "../support/hookHarness";

vi.mock("react", async () => await import("../support/hookHarness"));

function memoryStorage(): Storage {
    const data = new Map<string, string>();
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
        clear: () => data.clear(),
        key: (index: number) => [...data.keys()][index] ?? null,
        get length() {
            return data.size;
        },
    } as Storage;
}

let storage: Storage;

beforeEach(() => {
    storage = memoryStorage();
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("window", new EventTarget());
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("useShowDetails reacts to the Details setting", () => {
    it("shows the page's details when the fly-out changes Details to More, and returns when it changes back", () => {
        storage.setItem("details-preference", "fewer");
        storage.setItem("details-entra-report", "0");
        const page = renderHook(() => useShowDetails("entra-report"));
        expect(page.result).toMatchObject({ isDetailed: false, canToggle: true });

        writeDetailsPreference("more");
        notifyDisplayPreferencesChange();
        expect(page.result).toMatchObject({ isDetailed: true, canToggle: false });

        writeDetailsPreference("fewer");
        notifyDisplayPreferencesChange();
        expect(page.result).toMatchObject({ isDetailed: false, canToggle: true });
    });

    it("after Details changes, the page starts from its reset choice (writing the setting clears the pages)", () => {
        storage.setItem("details-preference", "fewer");
        storage.setItem("details-entra-report", "1");
        const page = renderHook(() => useShowDetails("entra-report"));
        expect(page.result.isDetailed).toBe(true);

        writeDetailsPreference("fewer");
        notifyDisplayPreferencesChange();
        expect(page.result.isDetailed).toBe(false);
    });
});
