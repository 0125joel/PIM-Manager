"use client";

import type { RefObject } from "react";
import { Menu, MenuDivider, MenuItem } from "@/components/ui/Menu";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useDisplayPreferences } from "@/hooks/useDisplayPreferences";

interface QuickSettingsProps {
    isOpen: boolean;
    onClose: () => void;
    /** The button that opened the fly-out (the top bar's quick settings button, or the account button of the bottom navigation) */
    anchorRef: RefObject<HTMLElement | null>;
    /** Placement classes, passed to the Menu. The parent must be relative. */
    className?: string;
}

/**
 * The display preferences of Settings > Display in one menu (the sliders button of the top bar, or the account menu
 * below 1024). Labels and options are the same as on the Settings page; the values are the same preferences.
 */
export function QuickSettings({ isOpen, onClose, anchorRef, className }: QuickSettingsProps) {
    const { theme, setTheme, viewMode, setViewMode, details, setDetails, azureReportView, setAzureReportView, tours, setTours } = useDisplayPreferences();

    // Choosing the link closes the menu and puts focus back on the opener before the page changes
    const select = (action: () => void) => () => {
        onClose();
        anchorRef.current?.focus();
        action();
    };

    return (
        <Menu isOpen={isOpen} onClose={onClose} anchorRef={anchorRef} ariaLabel="Quick settings" className={className}>
            <div data-visual-section="quick-settings">
            <div className="px-1 pb-1 pt-2">
                <p className="px-2 pb-1.5 text-xs text-muted">Theme</p>
                <SegmentedControl
                    variant="menu"
                    ariaLabel="Theme"
                    options={[
                        { value: "light", label: "Light" },
                        { value: "dark", label: "Dark" },
                        { value: "system", label: "System" },
                    ]}
                    value={theme}
                    onChange={setTheme}
                />
            </div>
            <div className="px-1 pb-1 pt-3">
                <p className="px-2 pb-1.5 text-xs text-muted">Dashboard opens in</p>
                <SegmentedControl
                    variant="menu"
                    ariaLabel="Dashboard opens in"
                    options={[
                        { value: "basic", label: "Basic" },
                        { value: "advanced", label: "Advanced" },
                    ]}
                    value={viewMode}
                    onChange={setViewMode}
                />
            </div>
            <div className="px-1 pb-1 pt-3">
                <p className="px-2 pb-1.5 text-xs text-muted">Details</p>
                <SegmentedControl
                    variant="menu"
                    ariaLabel="Details"
                    options={[
                        { value: "fewer", label: "Fewer" },
                        { value: "more", label: "More" },
                    ]}
                    value={details}
                    onChange={setDetails}
                />
                <p className="px-2 pt-1.5 text-xs leading-4 text-muted">Resets each page&apos;s own choice.</p>
            </div>
            <div className="px-1 pb-1 pt-3">
                <p className="px-2 pb-1.5 text-xs text-muted">Azure Report opens in</p>
                <SegmentedControl
                    variant="menu"
                    ariaLabel="Azure Report opens in"
                    options={[
                        { value: "roles", label: "Roles" },
                        { value: "assignments", label: "Assignments" },
                    ]}
                    value={azureReportView}
                    onChange={setAzureReportView}
                />
            </div>
            <div className="px-1 pb-1 pt-3">
                <p className="px-2 pb-1.5 text-xs text-muted">Tours</p>
                <SegmentedControl
                    variant="menu"
                    ariaLabel="Tours"
                    options={[
                        { value: "on", label: "On" },
                        { value: "off", label: "Off" },
                    ]}
                    value={tours}
                    onChange={setTours}
                />
            </div>

            <MenuDivider />
            <MenuItem label="All settings" href="/settings" onSelect={select(() => undefined)} />
            </div>
        </Menu>
    );
}
