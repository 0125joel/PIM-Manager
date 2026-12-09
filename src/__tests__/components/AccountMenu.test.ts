import { createElement, type RefObject } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AccountMenu, type AccountMenuContent } from "@/components/shell/AccountMenu";

/** Invented data. The account menu renders from props; the theme is no longer one of its sections. */

vi.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));
vi.mock("next/link", () => ({
    default: ({ href, children, ...rest }: { href: string; children: unknown }) => createElement("a", { href, ...rest }, children as never),
}));
vi.mock("@/components/shell/EnvironmentSwitcher", () => ({ EnvironmentSwitcher: () => null }));

const content: AccountMenuContent = {
    user: { displayName: "Alex Wilber", userPrincipalName: "alexw@contoso.com", initials: "AW" },
    tenantName: "Contoso",
    tenantId: "3f2a91c4-7d1e-4b6a-9e0f-5c8d2a1b7e63",
    updateInfo: null,
    appVersion: "v3.2.0",
    hasUnseenWhatsNew: false,
    onOpenWhatsNew: () => undefined,
    onOpenHelp: () => undefined,
    onSignOut: () => undefined,
};

const anchorRef: RefObject<HTMLElement | null> = { current: null };
const render = (extra: { onOpenQuickSettings?: () => void }) =>
    renderToStaticMarkup(createElement(AccountMenu, { ...content, ...extra, currentPath: "/dashboard", isOpen: true, onClose: () => undefined, anchorRef }));

describe("the account menu", () => {
    it("no longer shows a Theme section", () => {
        const html = render({});
        expect(html).not.toContain("Theme");
        expect(html).not.toContain('aria-label="Theme"');
    });

    it("shows Quick settings only when the bottom navigation passes its opener", () => {
        expect(render({ onOpenQuickSettings: () => undefined })).toContain("Quick settings</span>");
        expect(render({})).not.toContain("Quick settings");
    });
});
