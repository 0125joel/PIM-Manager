# Dashboard Pagina

Het Dashboard is de centrale hub voor het monitoren van je Privileged Identity Management (PIM) configuratie. Het biedt inzichten in roltoewijzingen, policies, beveiligingsinstellingen en gebruikersactiviteit.

---

## Overzicht

**Doel:** Realtime inzicht in PIM-dekking en de verdeling van toewijzingen over Directory Roles en PIM for Groups.

**Paginakop:** de titel, een Basic- of Advanced-schakelaar, in Advanced een schakelaar Privileged roles of All roles, **Show more details**, "synced N min ago", Refresh (slim verversen) en Export. Een lijn sluit de kop af. Onder de titel de "counting"-chips (Directory roles, PIM for Groups, Unmanaged groups, Security alerts) die bepalen welke workloads op deze pagina meetellen; ze staan er met details of als een chip uit staat. Een workload zonder toestemming toont een gestippelde chip met slot die de toestemming start.

**Filter:** een klik op een kaart, legenda-rij of Easy to miss-rij zet precies een filter, bewaard in de URL als `f` (bijvoorbeeld `/dashboard?f=mfa:neither`). Een balk onder de chips toont het filter als verwijderbare chip, een zin met het aantal en "Open in report with this filter". Escape wist het filter.

---

## Weergavemodi

### Basic

Acht kaarten (4 bij 2), daarna in twee kolommen: **Has access** (donut permanent, eligible, active time-bound) en **On activation** (Entra MFA, auth context, neither, met approval, justification en over 8 h), **Role-assignable groups outside PIM** en **From Microsoft** (de eigen PIM-alerts, rijen klappen inline open), **Easy to miss** (zes rijen in drie categorieen) en een **tipbalk** met tips die uit de tenant worden berekend. Elk getal staat gedefinieerd in `utils/dashboardStats.ts` en is getest met een fixture.

### Advanced

Dezelfde kop en kaarten, daarna vijf secties over de volle breedte: **Has access, and how**, **On activation** (grafieken voor MFA, approval, justification en maximale duur voor privileged of alle rollen, plus de lijst custom extensions), **PIM for Groups**, **Most privileged, and who approves** (top 6 accounts, approvers, een waarschuwing bij rollen met een approver) en **Right now** (lopende activeringen, eligibility die binnen 7 dagen eindigt). De secties gebruiken de hele tenant en worden gedimd zolang een filter actief is.

### Show more details

De pagina begint rustig: wat telt en filtert blijft staan, de rest wacht achter **Show more details**, naast Basic en Advanced.

| Weergave | Zonder details |
|----------|----------------|
| Basic | Geen Easy to miss en geen From Microsoft. Role-assignable groups outside PIM staat over de volle breedte en toont de eerste 5 groepen (groepen met een rol eerst), daarna "Show all N in Report" |
| Advanced | Geen custom extensions onder On activation en geen Right now. Most privileged toont de eerste 5 accounts en PIM for Groups de eerste 5 groepen buiten PIM, elk met een link naar het Rapport |

Basic en Advanced onthouden elk hun eigen keuze in deze browser. Een filter dat alleen een verborgen blok kan zetten, zoals een Easy to miss-rij in een gedeelde link, toont de details voor dat bezoek; vink je het vakje uit, dan verdwijnt het filter. Met **Details** op More in Settings toont elke weergave alles en is het vinkje weg.

---

## Kaarten

| Kaart | Getal |
|-------|-------|
| Roles and groups | Roldefinities plus onboarded groepen die meetellen |
| Active now | Actieve toewijzingen die door activering zijn ontstaan |
| Permanent | Actieve toewijzingen zonder einde door een beheerder |
| Eligible | Eligibility-schema's en -instanties |
| Privileged roles | Rollen met `isPrivileged` (All roles in Advanced: alle rollen) |
| Require approval | Privileged rollen waarvan het beleid goedkeuring vereist |
| Custom roles | Rollen die niet ingebouwd zijn |
| Groups under PIM | Aandeel onboarded groepen van de role-assignable groepen |

Getallen die van beleid afhangen tonen een plaatshouder tot het beleid geladen is; een mislukte lading toont een streepje en de reden.

---

## Toestanden

- **Laden:** skeletons, een voortgangslijn en een statuszin; nooit een 0 voor een onbekende waarde.
- **Geen toestemming:** een kader met slot en "Grant read access".
- **Alles in orde:** een succesregel ("No alerts. 7 checks passed.").
- **Mislukt:** een kader met de oorzaak (statuscode na pogingen), Try again en Dismiss; nooit een toast.

---

## Workload Management

### Workload Chips

Rij van gekleurde chips die actieve workloads tonen met tandwiel knop om Instellingen te openen.

**Chips:**
1. **Directory Roles** (Shield icoon) - Blauw wanneer zichtbaar
2. **Security Alerts** (Alert icoon) - Toggle onder Directory Roles
3. **PIM for Groups** (Users icoon) - Blauw wanneer zichtbaar
4. **Unmanaged Groups** (ShieldOff icoon) - Toggle onder PIM for Groups

**Gedrag:**
- Verborgen chips tonen met doorstreepte tekst + EyeOff icoon
- Kan niet alle workloads verbergen (minimaal 1 actief)
- URL override: `?workload=pimGroups` toont alleen die workload

### Instellingenpagina

Workloadrechten, weergave, noodtoegangsaccounts en geavanceerde opties staan op de pagina `/settings` (het tandwiel naast de chips, of het accountmenu); de weergavekeuzes staan ook in Quick settings. Toestemming vraag je per workload aan vanuit de rechtentabel. Voorkeuren worden opgeslagen in localStorage (`pim_feature_enabled_`, `pim_write_consent_`).

---

## Filtersysteem

Een filtermodel voor dashboard en rapport (`utils/dashboardFilter.ts`): `assignment`, `privileged`, `approval`, `mfa`, `justification`, `maxDuration`, `principalType`, `noEndDate`, `activationNotification`, `hasEligible`, `roleTemplateId`, `customRole`, `excludeEmergency`. Een klik zet precies een filter, meerdere sleutels worden `f=sleutel:waarde,sleutel:waarde`. Een filter op een activatieterm zonder `privileged` wordt als privileged rollen toegepast. "Open in report with this filter" neemt het filter mee naar `/report?f=...`, waar het rapport dezelfde functies toepast, zodat beide dezelfde rollen tonen.

---

## Navigatie naar Rapport

| Component | Link | Gedrag |
|-----------|------|--------|
| Filterbalk | "Open in report with this filter" | `/report?f={filter}` |
| Advanced PIM for Groups | "All in report" | `/report` |

---

## Databronnen

**Contexten & Hooks:**

| Databron | Doel |
|----------|------|
| `usePimData()` | Directory roles + toewijzingen + policies |
| `useUnifiedPimData()` | PIM for Groups + workload management |
| `useDashboardFilter()` | Het filter `f` in de URL |
| `useSecurityAlerts()` | Microsoft security alerts API |
| `useDashboardScope()` | Privileged of All roles (Advanced) |
| `useViewMode()` | Basis/Geavanceerd toggle status |

---

## PDF Export

**Getriggerd door:** "Export PDF" knop in header

**Export Bevat:**
- Alle zichtbare grafieken (gebaseerd op workload selectie)
- Gefilterde rollen/groepen data
- Tenant ID en gebruikersinfo
- Security alerts (indien toestemming verleend)
- Filter samenvatting (indien actief)

**Componenten:** `ExportDialog` (PDF of CSV; de CSV heeft de kolommen van het Overview-toewijzingenbestand van de Report, `utils/exportSchema.ts`; detail, doelgroep, namen, grafiekstijl, workloads, filter, inhoudsblokken); de inhoud komt uit `utils/exportReport.ts` en `components/pdf/ReportDocument.tsx` tekent hem

---

## Data Verversen

**Ververs Mechanisme:**
- **Knop:** "Data verversen" (rechtsboven)
- **Handler:** Roept `refreshAllWorkloads()` aan van UnifiedPimContext
- **Uitgeschakeld wanneer:** Data laden of policies laden

**Laadindicatoren:**
- `LoadingStatus` component toont huidige laadstatus
- `SyncStatus` component toont laatste sync tijd
- Spinner op Ververs knop tijdens laden

**Auto-refresh:** Bij component mount als geen data en geen fout

---

## Gebruikersinteracties Samenvatting

| Interactie | Resultaat |
|------------|-----------|
| Toggle weergavemodus | Schakel dashboard complexiteit |
| Bekijk Workload instellingen | Open Instellingen modal |
| Verberg/toon workload | Verberg/toon data + grafieken |
| Filter toepassen | URL bijgewerkt, data gefilterd |
| Rapport Bekijken | Navigeer naar `/report` met filters |
| Data verversen | Haal alle workloads opnieuw op |
| Exporteer naar PDF | Open export modal |
| Zoek rollen/groepen | Filter weergegeven items |
| Vouw alert uit | Toon volledige beschrijving |
| Verberg alert | Verberg alert (session-stored) |
| Pauzeer Pro Tips | Stop auto-rotatie |

---

## Volgende Stappen

- [Rapport Pagina](./08-rapport-pagina.md) - Gedetailleerde configuratieweergave
- [Belangrijke Concepten](./06-belangrijke-concepten.md) - PIM-terminologie begrijpen
- [Dataflow](./03-dataflow.md) - Hoe data opgehaald en verwerkt wordt
