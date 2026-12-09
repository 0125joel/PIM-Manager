import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWriteAccess } from "@/hooks/useWriteAccess";
import { fetchMyActiveRoles, fetchMyEligibleRoles, fetchMyOwnedGroups } from "@/services/writeAccessService";
import { setWriteConsentGranted } from "@/hooks/useIncrementalConsent";
import { renderHook } from "../support/hookHarness";

/** The shared access check across pages: a check made before a write grant is not taken over after it. Nothing reaches a tenant. */

const consent = vi.hoisted(() => ({ granted: new Set<string>() }));
const getGraphClient = vi.hoisted(() => vi.fn(async () => ({ graph: true })));
const msal = vi.hoisted(() => ({ accounts: [] as Array<{ homeAccountId: string }>, instance: null as unknown }));

vi.mock("react", async () => await import("../support/hookHarness"));
vi.mock("@azure/msal-react", () => ({ useMsal: () => ({ instance: msal.instance, accounts: msal.accounts }) }));
vi.mock("@/contexts/UnifiedPimContext", () => ({
    useUnifiedActions: () => ({ getGraphClient }),
    useUnifiedData: () => ({ workloads: { directoryRoles: { data: [] }, pimGroups: { data: [] } }, isWorkloadConsented: () => true }),
    useUnifiedLoading: () => ({ workloads: { directoryRoles: { phase: "complete" } } }),
}));
// An in-memory stand-in for the stored write-consent flags (the real module reads localStorage)
vi.mock("@/hooks/useIncrementalConsent", () => ({
    WORKLOAD_SCOPES: { pimGroups: ["PrivilegedAccess.Read.AzureADGroup"] },
    WORKLOAD_WRITE_SCOPES: { directoryRoles: ["RoleManagement.ReadWrite.Directory"], pimGroups: ["PrivilegedAccess.ReadWrite.AzureADGroup"] },
    isWriteConsentGranted: (workload: string) => consent.granted.has(workload),
    setWriteConsentGranted: (workload: string, granted: boolean) => {
        if (granted) consent.granted.add(workload);
        else consent.granted.delete(workload);
    },
}));
vi.mock("@/services/writeAccessService", () => ({
    fetchMyActiveRoles: vi.fn(async () => []),
    fetchMyEligibleRoles: vi.fn(async () => []),
    fetchMyOwnedGroups: vi.fn(async () => []),
    fetchMyGroupInstances: vi.fn(async () => []),
    fetchAdministrativeUnitGroups: vi.fn(async () => []),
    fetchScopedGroup: vi.fn(async () => null),
}));
vi.mock("@/utils/logger", () => ({ Logger: { warn: vi.fn(), error: vi.fn(), info: vi.fn(), debug: vi.fn() } }));

async function settle(): Promise<void> {
    for (let i = 0; i < 20; i++) await new Promise((resolve) => setTimeout(resolve, 0));
}

let accountSeq = 0;

beforeEach(() => {
    vi.clearAllMocks();
    consent.granted.clear();
    // A new account per test: the shared check lives for the whole test file
    accountSeq += 1;
    msal.accounts = [{ homeAccountId: `00000000-0000-4000-8000-${String(accountSeq).padStart(12, "0")}.tenant` }];
    msal.instance = { acquireTokenSilent: vi.fn(async () => ({ accessToken: "token" })) };
});

describe("useWriteAccess shared check", () => {
    it("takes over a check made earlier when no write consent changed", async () => {
        const first = renderHook(() => useWriteAccess());
        await settle();
        expect(first.result.status).toBe("ready");
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(1);

        const second = renderHook(() => useWriteAccess());
        await settle();
        expect(second.result.status).toBe("ready");
        expect(second.result.checkedAt).toBe(first.result.checkedAt);
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(1);
    });

    it("does not take over a check made before a directory roles write grant", async () => {
        const first = renderHook(() => useWriteAccess());
        await settle();
        expect(first.result.status).toBe("ready");
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(1);

        setWriteConsentGranted("directoryRoles", true);

        const second = renderHook(() => useWriteAccess());
        await settle();
        // The page reads again instead of showing the old decision
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(2);
        expect(second.result.status).toBe("ready");
        expect(second.result.checkedAt).not.toBe(first.result.checkedAt);
        expect(fetchMyOwnedGroups).toHaveBeenCalledTimes(2);
        expect(fetchMyEligibleRoles).toHaveBeenCalledTimes(2);
    });

    it("clears a stored grant when the probe says it is not granted, without reading twice", async () => {
        consent.granted.add("directoryRoles");
        const notGranted = Object.assign(new Error("consent needed"), { name: "InteractionRequiredAuthError" });
        msal.instance = { acquireTokenSilent: vi.fn(async () => { throw notGranted; }) };

        const hook = renderHook(() => useWriteAccess());
        await settle();
        expect(hook.result.status).toBe("ready");
        expect(hook.result.access?.appPermission.directoryRoles).toBe("notGranted");
        // A revoke, or a flag another account left: the stored grant no longer counts
        expect(consent.granted.has("directoryRoles")).toBe(false);

        hook.rerender();
        await settle();
        // The cleared flag changed the key, but this read was already the check for it
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(1);
    });

    it("reads once when a grant is followed by a recheck on the same page", async () => {
        const hook = renderHook(() => useWriteAccess());
        await settle();
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(1);

        // Configure's grant: the flag is set, then the page reads again itself
        setWriteConsentGranted("directoryRoles", true);
        await hook.result.recheck();
        hook.rerender();
        await settle();
        expect(fetchMyActiveRoles).toHaveBeenCalledTimes(2);
    });
});
