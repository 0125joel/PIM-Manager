import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DISPLAY_PREFERENCES_EVENT } from "@/utils/displayPreferences";
import { useDisplayPreferences } from "@/hooks/useDisplayPreferences";
import { renderHook } from "../support/hookHarness";

/** Two instances (the Settings page and the quick settings fly-out) must agree: a setter in one re-reads the other. */

const themeMock = vi.hoisted(() => ({ setTheme: vi.fn() }));

vi.mock("react", async () => await import("../support/hookHarness"));
vi.mock("@/contexts/ThemeContext", () => ({ useTheme: () => ({ theme: "system", setTheme: themeMock.setTheme }) }));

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
    vi.clearAllMocks();
    storage = memoryStorage();
    vi.stubGlobal("localStorage", storage);
    vi.stubGlobal("window", new EventTarget());
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("useDisplayPreferences", () => {
    it("starts from the stored values, with the defaults when nothing is stored", () => {
        const empty = renderHook(() => useDisplayPreferences());
        expect(empty.result).toMatchObject({ viewMode: "basic", azureReportView: "roles", details: "fewer", tours: "on" });

        storage.setItem("dashboard-view-mode", "advanced");
        storage.setItem("tours-setting", "off");
        const stored = renderHook(() => useDisplayPreferences());
        expect(stored.result).toMatchObject({ viewMode: "advanced", tours: "off" });
    });

    it("a setter writes the stored value and the other instance re-reads it", () => {
        const settings = renderHook(() => useDisplayPreferences());
        const flyout = renderHook(() => useDisplayPreferences());

        settings.result.setViewMode("advanced");
        expect(storage.getItem("dashboard-view-mode")).toBe("advanced");
        expect(flyout.result.viewMode).toBe("advanced");

        flyout.result.setAzureReportView("assignments");
        expect(storage.getItem("azure-report-view")).toBe("assignments");
        expect(settings.result.azureReportView).toBe("assignments");

        flyout.result.setTours("off");
        expect(storage.getItem("tours-setting")).toBe("off");
        expect(settings.result.tours).toBe("off");
    });

    it("changing Details writes the setting, clears the pages' choices and notifies the other instance", () => {
        storage.setItem("details-entra-report", "1");
        const settings = renderHook(() => useDisplayPreferences());
        const flyout = renderHook(() => useDisplayPreferences());
        const notified = vi.fn();
        window.addEventListener(DISPLAY_PREFERENCES_EVENT, notified);

        flyout.result.setDetails("more");

        expect(storage.getItem("details-preference")).toBe("more");
        expect(storage.getItem("details-entra-report")).toBeNull();
        expect(settings.result.details).toBe("more");
        expect(notified).toHaveBeenCalledTimes(1);
    });

    it("the theme setter applies the theme through ThemeProvider and notifies", () => {
        const notified = vi.fn();
        window.addEventListener(DISPLAY_PREFERENCES_EVENT, notified);
        const hook = renderHook(() => useDisplayPreferences());

        hook.result.setTheme("dark");

        expect(themeMock.setTheme).toHaveBeenCalledWith("dark");
        expect(notified).toHaveBeenCalledTimes(1);
    });
});
