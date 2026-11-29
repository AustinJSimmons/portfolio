'use client';

import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckSquare,
  Code2,
  FileSpreadsheet,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
  Workflow,
} from 'lucide-react';

const DEMO_ADDONS = [
  { id: 'TYRO Bedliner Spray', label: 'TYRO Bedliner Spray', longPrep: true },
  { id: '3M', label: '3M Film', longPrep: true },
  { id: 'PPF', label: 'PPF', longPrep: true },
  { id: 'Undercoating', label: 'Undercoating', longPrep: true },
  { id: 'CFD', label: 'CFD (In-House Exception)', longPrep: false },
] as const;

const CODE_SNIPPETS = {
  sync: {
    title: 'processFormSubmission.gs',
    subtitle: 'ArrayFormula gap bypass + dynamic checkbox & Column Q formula injection',
    code: `// Scan Column A bottom-to-top to find true last row (bypasses ArrayFormula quirks)
var aVals = mainSheet.getRange("A:A").getValues();
var lastRow = 0;
for (var i = aVals.length - 1; i >= 0; i--) {
  if (aVals[i][0] !== "") { lastRow = i + 1; break; }
}
mainSheet.getRange(lastRow + 1, 1, 1, 17).setValues([rowValues]);

// Build Recon Status row: false = requested checkbox, "N/A" = skipped
ALL_ADDONS.forEach(function (addon) {
  reconRow.push(addonsArray.indexOf(addon) !== -1 ? false : "N/A");
});
reconSheet.appendRow(reconRow);

// Convert 'false' cells into clickable checkboxes & inject live Status formula
var newRow = reconSheet.getLastRow();
for (var col = 5; col <= 4 + ALL_ADDONS.length; col++) {
  if (reconRow[col - 1] === false) {
    reconSheet.getRange(newRow, col).insertCheckboxes();
  }
}
reconSheet.getRange(newRow, 17).setFormula(buildStatusFormula(newRow));`,
  },
  routing: {
    title: 'autoCreateDeliveryEvent.gs',
    subtitle: 'Department-conditional Calendar invites + Google Group workaround',
    code: `// Conditional routing by requested work & add-ons
if (hasAddon("TYRO Bedliner Spray") || hasText(pqNumber) || hasText(partsNeeded)) {
  guestsToInvite.push("parts@demo-auto.example");
}

// In-house recon lead receives all in-house items EXCEPT CFD
var inHouseItems = [
  "Undercoating", "Paint Protection", "Ceramic/Graphene",
  "Leather Protection", "Fabric/Carpet Protection",
  "Corrosion (Rust) Module", "Rust Spray"
];
if (inHouseItems.some(hasAddon)) {
  guestsToInvite.push("inhouse@demo-auto.example");
}

if (hasText(mechanicalWork)) {
  guestsToInvite.push("service@demo-auto.example");
}

// Create event with individuals first, then append Google Group separately
var event = calendar.createEvent(title, start, end, { guests: cleanGuests.join(",") });
event.addGuest("managers@demo-auto.example");`,
  },
  rollover: {
    title: 'monthlyRollover.gs',
    subtitle: 'Automated monthly tab archiving + reverse-order purge of completed deliveries',
    code: `// Archive snapshot of last month before pruning active rows
var d = new Date();
d.setMonth(d.getMonth() - 1);
var archiveName = Utilities.formatDate(d, ss.getSpreadsheetTimeZone(), "MMM yyyy");
mainSheet.copyTo(ss).setName("Form Responses - " + archiveName);
reconSheet.copyTo(ss).setName("Recon Status - " + archiveName);

// Flag completed vehicles ("Ready" or "No AddOns") by linked timestamp
for (var i = 1; i < reconData.length; i++) {
  var status = reconData[i][16];
  if (status === "Ready" || status === "No AddOns") {
    completedTimestamps.push(toTimestampKey(reconData[i][0]));
  }
}

// Purge matching rows backwards so row deletion never shifts remaining indices
for (var j = mainData.length - 1; j >= 1; j--) {
  if (completedTimestamps.indexOf(toTimestampKey(mainData[j][0])) !== -1) {
    mainSheet.deleteRow(j + 1);
  }
}`,
  },
};

type PanelTab = 'simulator' | 'code';
type SnippetKey = keyof typeof CODE_SNIPPETS;

export function DealershipPlaceholderPanel() {
  const [activeTab, setActiveTab] = useState<PanelTab>('simulator');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([
    'TYRO Bedliner Spray',
    '3M',
  ]);
  const [hasPartsOrPq, setHasPartsOrPq] = useState(true);
  const [hasMechanical, setHasMechanical] = useState(false);
  const [snippetKey, setSnippetKey] = useState<SnippetKey>('sync');

  const stages = [
    {
      icon: FileSpreadsheet,
      title: '1. Custom Intake Webform',
      detail:
        'Tailwind webform served via Apps Script HtmlService enforcing required fields, stock numbers, and a +2-day lead-time lock for long-prep add-ons.',
    },
    {
      icon: ShieldCheck,
      title: '2. Apps Script Sync & Routing',
      detail:
        'Bypasses ArrayFormula gaps with a bottom-up Column A scan, links Form Responses to Recon Status by timestamp, and routes Calendar invites per department.',
    },
    {
      icon: Workflow,
      title: '3. Live Recon Tracker & Rollover',
      detail:
        'Generates per-addon checkboxes + Column Q status formulas, and runs monthlyRollover() to archive completed rows and purge active sheets safely.',
    },
  ];

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const needsTwoDayLead = selectedAddons.some((id) =>
    DEMO_ADDONS.find((a) => a.id === id)?.longPrep
  );

  const routedRecipients = [
    { role: 'Delivery Coordinator', reason: 'Always included' },
    { role: 'Sales Managers Group', reason: 'Appended via addGuest()' },
    ...(selectedAddons.includes('TYRO Bedliner Spray') || hasPartsOrPq
      ? [{ role: 'Parts & Bedliner Lead', reason: 'TYRO Bedliner or PQ#/Parts' }]
      : []),
    ...(selectedAddons.includes('Undercoating')
      ? [{ role: 'In-House Recon Lead', reason: 'In-house item (excludes CFD)' }]
      : []),
    ...(hasMechanical
      ? [{ role: 'Mechanical Service Lead', reason: 'Mechanical work entered' }]
      : []),
  ];

  const generatedStatus =
    selectedAddons.length === 0 ? 'No AddOns' : 'Not Started';

  const activeSnippet = CODE_SNIPPETS[snippetKey];

  return (
    <div className="space-y-6">
      {/* 3-Stage Architecture Strip */}
      <div className="print-break-avoid rounded-2xl border border-border bg-surface p-6">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
          Production Architecture
        </span>
        <h3 className="mt-1 text-xl font-bold text-foreground">
          End-to-End Google Sheets + Apps Script Pipeline
        </h3>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {stages.map((stage, idx) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.title}
                className="relative rounded-xl border border-border bg-background/70 p-4"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                  <Icon className="h-4 w-4 shrink-0 text-accent" />
                  <span>{stage.title}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {stage.detail}
                </p>
                {idx < stages.length - 1 && (
                  <ArrowRight className="hidden md:block absolute -right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-surface text-muted" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Simulator & Sanitized Code Tabs */}
      <div className="print-break-avoid rounded-2xl border border-border bg-surface p-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
              Interactive Logic Explorer
            </span>
            <h3 className="mt-1 text-xl font-bold text-foreground">
              {activeTab === 'simulator'
                ? 'Routing, Lead-Time & Sheet Row Simulator'
                : 'Sanitized Apps Script Excerpts'}
            </h3>
          </div>

          <div className="no-print inline-flex rounded-xl border border-border bg-background p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'simulator'
                  ? 'bg-accent-soft text-accent ring-1 ring-purple-400/35'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Workflow Simulator</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-all cursor-pointer ${
                activeTab === 'code'
                  ? 'bg-accent-soft text-accent ring-1 ring-purple-400/35'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span>Sanitized Code</span>
            </button>
          </div>
        </div>

        {activeTab === 'simulator' ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Inputs */}
            <div className="space-y-5 rounded-xl border border-border bg-background/70 p-5">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Toggle Sample Add-Ons
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {DEMO_ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          checked
                            ? 'bg-accent-strong text-white'
                            : 'bg-surface-elevated text-zinc-300 ring-1 ring-border hover:text-foreground'
                        }`}
                      >
                        {addon.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-border pt-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Toggle Required Work Fields
                </div>
                <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasPartsOrPq}
                    onChange={(e) => setHasPartsOrPq(e.target.checked)}
                    className="h-4 w-4 accent-purple-400"
                  />
                  <span>PQ# or Parts Needed filled in</span>
                </label>
                <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasMechanical}
                    onChange={(e) => setHasMechanical(e.target.checked)}
                    className="h-4 w-4 accent-purple-400"
                  />
                  <span>Mechanical Work Required filled in</span>
                </label>
              </div>
            </div>

            {/* Live Computed Outputs */}
            <div className="space-y-4">
              {/* Lead-Time Guardrail */}
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                  <CalendarClock className="h-4 w-4" />
                  <span>Webform Delivery Date Guardrail</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-foreground">
                  {needsTwoDayLead
                    ? 'Locked: Earliest selectable date is +2 days out'
                    : 'Standard: Same-day or future dates allowed'}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {needsTwoDayLead
                    ? 'Triggered because at least one long-prep add-on (3M, PPF, Bedliner, or Undercoating) is selected.'
                    : 'No long-prep add-ons selected (CFD alone does not force the 2-day buffer).'}
                </p>
              </div>

              {/* Department Routing */}
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                  <Mail className="h-4 w-4" />
                  <span>Auto-Routed Calendar Invitees ({routedRecipients.length})</span>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {routedRecipients.map((r) => (
                    <li
                      key={r.role}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold text-zinc-100">{r.role}</span>
                      <span className="font-mono text-muted">{r.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recon Status Row Preview */}
              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                    <CheckSquare className="h-4 w-4" />
                    <span>Generated Recon Status Row</span>
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      generatedStatus === 'No AddOns'
                        ? 'bg-zinc-800 text-zinc-300'
                        : 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/30'
                    }`}
                  >
                    Col Q: {generatedStatus}
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {DEMO_ADDONS.map((addon) => {
                    const active = selectedAddons.includes(addon.id);
                    return (
                      <span
                        key={addon.id}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] ring-1 ${
                          active
                            ? 'border-purple-400/40 bg-accent-soft text-purple-200 ring-purple-400/30'
                            : 'bg-surface text-zinc-500 ring-border'
                        }`}
                      >
                        {addon.id}: {active ? '[ ]' : 'N/A'}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="no-print flex flex-wrap gap-2">
              {(Object.keys(CODE_SNIPPETS) as SnippetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSnippetKey(key)}
                  className={`rounded-lg px-3 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                    snippetKey === key
                      ? 'bg-accent-strong text-white'
                      : 'bg-surface-elevated text-zinc-300 ring-1 ring-border hover:text-foreground'
                  }`}
                >
                  {CODE_SNIPPETS[key].title}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-border bg-background p-4">
              <p className="mb-3 text-xs font-medium text-muted">
                {activeSnippet.subtitle}
              </p>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-zinc-200">
                <code>{activeSnippet.code}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
