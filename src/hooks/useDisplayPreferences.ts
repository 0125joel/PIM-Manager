"use client";

import { useCallback, useEffect, useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { notifyDisplayPreferencesChange, onDisplayPreferencesChange } from "@/utils/displayPreferences";
import { readViewMode, writeViewMode, type ViewModePreference } from "@/utils/viewModePreference";
import { readAzureReportView, writeAzureReportView, type AzureReportViewPreference } from "@/utils/azureReportViewPreference";
import { readDetailsPreference, writeDetailsPreference, type DetailsPreference } from "@/utils/detailsPreference";
import { readTourSetting, writeTourSetting, type TourSetting } from "@/utils/tourProgress";

export type ThemeChoice = "light" | "dark" | "system";

export interface DisplayPreferences {
    theme: ThemeChoice;
    setTheme: (theme: ThemeChoice) => void;
    viewMode: ViewModePreference;
    setViewMode: (mode: ViewModePreference) => void;
    azureReportView: AzureReportViewPreference;
    setAzureReportView: (view: AzureReportViewPreference) => void;
    details: DetailsPreference;
    setDetails: (value: DetailsPreference) => void;
    tours: TourSetting;
    setTours: (value: TourSetting) => void;
}

/**
 * The display preferences of this browser, for the Settings page and the quick settings fly-out. Every setter writes the
 * stored value (the same write functions and side effects as before) and notifies this tab, so each instance re-reads.
 * Theme is read from ThemeProvider, which already shares it between instances.
 */
export function useDisplayPreferences(): DisplayPreferences {
    const { theme, setTheme: applyTheme } = useTheme();
    const [viewMode, setViewModeState] = useState<ViewModePreference>(() => (typeof window === "undefined" ? "basic" : (readViewMode() ?? "basic")));
    const [azureReportView, setAzureReportViewState] = useState<AzureReportViewPreference>(() => (typeof window === "undefined" ? "roles" : readAzureReportView()));
    const [details, setDetailsState] = useState<DetailsPreference>(() => (typeof window === "undefined" ? "fewer" : readDetailsPreference()));
    const [tours, setToursState] = useState<TourSetting>(() => (typeof window === "undefined" ? "on" : readTourSetting()));

    // Another instance changed a preference: read the stored values again
    useEffect(() => onDisplayPreferencesChange(() => {
        setViewModeState(readViewMode() ?? "basic");
        setAzureReportViewState(readAzureReportView());
        setDetailsState(readDetailsPreference());
        setToursState(readTourSetting());
    }), []);

    const setViewMode = useCallback((mode: ViewModePreference) => {
        setViewModeState(mode);
        writeViewMode(mode);
        notifyDisplayPreferencesChange();
    }, []);

    const setAzureReportView = useCallback((view: AzureReportViewPreference) => {
        setAzureReportViewState(view);
        writeAzureReportView(view);
        notifyDisplayPreferencesChange();
    }, []);

    // Writing the details setting also clears the pages' own choices (writeDetailsPreference), so every page re-reads
    const setDetails = useCallback((value: DetailsPreference) => {
        setDetailsState(value);
        writeDetailsPreference(value);
        notifyDisplayPreferencesChange();
    }, []);

    const setTours = useCallback((value: TourSetting) => {
        setToursState(value);
        writeTourSetting(value);
        notifyDisplayPreferencesChange();
    }, []);

    const setTheme = useCallback((value: ThemeChoice) => {
        applyTheme(value);
        notifyDisplayPreferencesChange();
    }, [applyTheme]);

    return { theme, setTheme, viewMode, setViewMode, azureReportView, setAzureReportView, details, setDetails, tours, setTours };
}
