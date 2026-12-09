"use client";

import { useCallback } from "react";
import { useMsal } from "@azure/msal-react";
import { clearAzureSession } from "@/contexts/AzureContext";
import { useUnifiedActions } from "@/contexts/UnifiedPimContext";
import { clearPimSessionCaches } from "@/utils/cacheUtils";
import { clearCustomExtensionsCache } from "@/hooks/useCustomExtensions";
import { clearStoredBaskets } from "@/utils/configureBasket";
import { clearConfigureHistory } from "@/utils/configureHistory";
import { clearWorkspaceChoices } from "@/utils/auditWorkspaceChoice";
import { setWriteConsentGranted } from "@/hooks/useIncrementalConsent";

/**
 * Stops and clears the Azure data first (its provider lives under /azure, outside the shell, so through
 * `clearAzureSession`; a run that ends later can then not write its cache back), then the cached Graph data (see
 * utils/cacheUtils.ts), the Configure basket and history, the chosen Log Analytics workspaces, the stored write grants and the loaded data, then signs out of Microsoft Entra ID.
 */
export function useSignOut(): () => void {
    const { instance } = useMsal();
    const { clearWorkload } = useUnifiedActions();

    return useCallback(() => {
        clearAzureSession();
        clearPimSessionCaches();
        clearStoredBaskets(typeof sessionStorage === "undefined" ? null : sessionStorage);
        // Reading localStorage itself throws when site data is blocked
        let local: Storage | null = null;
        try { local = typeof localStorage === "undefined" ? null : localStorage; } catch { /* blocked: nothing stored */ }
        clearConfigureHistory(local, typeof sessionStorage === "undefined" ? null : sessionStorage);
        clearCustomExtensionsCache();
        // The Log Analytics workspaces chosen for the Audit page: only their ids are stored, and they go with the session
        clearWorkspaceChoices(local);
        // The stored write grants belong to this account; the next sign-in finds them again with its own probes
        try {
            setWriteConsentGranted("directoryRoles", false);
            setWriteConsentGranted("pimGroups", false);
        } catch { /* blocked: nothing stored */ }
        clearWorkload("directoryRoles");
        clearWorkload("pimGroups");
        instance.logoutRedirect({ postLogoutRedirectUri: window.location.origin });
    }, [instance, clearWorkload]);
}
