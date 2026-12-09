import { createElement, type RefObject } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { QuickSettings } from "@/components/shell/QuickSettings";

/** Invented data. The fly-out renders from the display preferences; the test renders the markup without a browser. */

vi.mock("@/contexts/ThemeContext", () => ({ useTheme: () => ({ theme: "system", setTheme: () => undefined }) }));
vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: unknown }) => createElement("a", { href, ...rest }, children as never),
}));

const anchorRef: RefObject<HTMLElement | null> = { current: null };
const render = (isOpen: boolean) => renderToStaticMarkup(createElement(QuickSettings, { isOpen, onClose: () => undefined, anchorRef }));

describe("the quick settings fly-out", () => {
    it("renders nothing while closed", () => {
        expect(render(false)).toBe("");
    });

    it("shows the five display controls with the Settings labels and an All settings link", () => {
        const html = render(true);
        expect(html).toContain('aria-label="Quick settings"');
        for (const label of ["Theme", "Dashboard opens in", "Details", "Azure Report opens in", "Tours"]) {
            expect(html).toContain(`>${label}</p>`);
        }
        expect(html.match(/role="group"/g)?.length).toBe(5);
        expect(html).toContain('href="/settings"');
        expect(html).toContain("All settings");
        expect(html).toContain("Resets each page&#x27;s own choice.");
    });

    it("keeps the option texts of Settings and adds no explanatory lines", () => {
        const html = render(true);
        for (const option of ["Light", "Dark", "System", "Basic", "Advanced", "Fewer", "More", "Roles", "Assignments", "On", "Off"]) {
            expect(html).toContain(`>${option}</button>`);
        }
        expect(html).not.toContain("remembers its own");
        expect(html).not.toContain("starts the first time");
    });
});
