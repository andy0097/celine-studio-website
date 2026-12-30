"use client";

import { RefreshIcon } from "@sanity/icons/Refresh";
import { SearchIcon } from "@sanity/icons/Search";
import { Badge, Box, Button, Card, Flex, Grid, Heading, Select, Spinner, Stack, Text, TextArea, TextInput } from "@sanity/ui";
import { useToast } from "@sanity/ui/toast";
import { useCallback, useEffect, useMemo, useState, type ComponentProps } from "react";
import type { LeadKind } from "@/lib/leads/lead";
import type { LeadRow, LeadStatus } from "@/lib/leads/store";
import { useAdminApi, useAdminFile } from "./useAdminApi";

const STATUSES: { value: LeadStatus; title: string; tone: ComponentProps<typeof Badge>["tone"] }[] = [
  { value: "new", title: "New", tone: "primary" },
  { value: "contacted", title: "Contacted", tone: "suggest" },
  { value: "meeting", title: "Meeting", tone: "suggest" },
  { value: "proposal", title: "Proposal", tone: "caution" },
  { value: "won", title: "Won", tone: "positive" },
  { value: "lost", title: "Lost", tone: "critical" },
];
const STATUS = Object.fromEntries(STATUSES.map((s) => [s.value, s])) as Record<LeadStatus, (typeof STATUSES)[number]>;
const TYPE: Record<NonNullable<LeadRow["project_type"]>, string> = { residential: "Residential", horeca: "HORECA", onSite: "On-site visit" };
/** Which form a request came from. */
const KINDS: { value: LeadKind; title: string; tone: ComponentProps<typeof Badge>["tone"] }[] = [
  { value: "consultation", title: "Consultation", tone: "default" },
  { value: "siteVisit", title: "Site visit", tone: "caution" },
];
const KIND = Object.fromEntries(KINDS.map((k) => [k.value, k])) as Record<LeadKind, (typeof KINDS)[number]>;
const MEETING: Record<NonNullable<LeadRow["meeting"]>, string> = { online: "Online", inPerson: "In person" };
/** The question an unfinished request stopped at. */
const STEP: Record<LeadRow["step"], string> = {
  name: "Name",
  contact: "Email",
  project: "Project type",
  meeting: "Online or in person",
  place: "Choosing the café",
  time: "Choosing a day and hour",
  confirm: "Last note, before booking",
  location: "Where the site is",
  date: "Preferred date",
  files: "Files and details",
  done: "Finished",
};

type Filter = "finished" | "unfinished" | "all" | LeadStatus;
const FORM_FILTERS: { value: Filter; title: string }[] = [
  { value: "finished", title: "Finished" },
  { value: "unfinished", title: "Unfinished" },
  { value: "all", title: "All started" },
];

const matches = (lead: LeadRow, filter: Filter) =>
  filter === "all" ? true : filter === "finished" ? lead.finished : filter === "unfinished" ? !lead.finished : lead.finished && lead.status === filter;

/** "Tue 6 Jan, 10:00" from "2027-01-06T10:00". */
const slot = (value: string) => {
  const [day, time] = value.split("T");
  return `${new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}, ${time}`;
};
const when = (l: LeadRow) => (l.slot ? slot(l.slot) : l.calendly ? "Booked in Calendly" : null);

/** "Fri 15 Jan 2027" from "2027-01-15". */
const day = (value: string) =>
  new Date(`${value}T12:00:00`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

const date = (iso: string) =>
  new Date(iso).toLocaleString("ro-RO", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });

/**
 * The Leads tool: every request from the booking and site-visit forms, newest
 * first. Filter by form and status, search, open one to move it along (new → contacted → meeting →
 * proposal → won/lost) and keep notes. Data comes from /api/admin/leads.
 */
export function LeadsTool() {
  const api = useAdminApi();
  const toast = useToast();
  const [leads, setLeads] = useState<LeadRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("finished");
  const [kind, setKind] = useState<LeadKind | "all">("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api<{ leads: LeadRow[] }>("leads").then(
        (res) => {
          setError(null);
          setLeads(res.leads);
        },
        (e: Error) => setError(e.message),
      ),
    [api],
  );

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(
    async (id: string, patch: { status?: LeadStatus; notes?: string | null }) => {
      try {
        const { lead } = await api<{ lead: LeadRow }>(`leads/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
        setLeads((all) => all?.map((l) => (l.id === id ? lead : l)) ?? null);
        toast.push({ status: "success", title: "Saved" });
      } catch (e) {
        toast.push({ status: "error", title: "Not saved", description: (e as Error).message });
      }
    },
    [api, toast],
  );

  // GDPR erasure request: gone for good, no undo.
  const remove = useCallback(
    async (lead: LeadRow) => {
      if (!window.confirm(`Delete ${lead.name}'s request for good? This cannot be undone.`)) return;
      try {
        await api(`leads/${lead.id}`, { method: "DELETE" });
        setLeads((all) => all?.filter((l) => l.id !== lead.id) ?? null);
        setOpenId(null);
        toast.push({ status: "success", title: "Deleted" });
      } catch (e) {
        toast.push({ status: "error", title: "Not deleted", description: (e as Error).message });
      }
    },
    [api, toast],
  );

  // The status counts follow the form chosen; the form counts cover every finished request.
  const ofKind = useMemo(() => (leads ?? []).filter((l) => kind === "all" || l.kind === kind), [leads, kind]);
  const kindCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const l of leads ?? []) if (l.finished) for (const k of ["all", l.kind]) c[k] = (c[k] ?? 0) + 1;
    return c;
  }, [leads]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const l of ofKind) for (const f of [...FORM_FILTERS.map((x) => x.value), ...STATUSES.map((x) => x.value)]) if (matches(l, f)) c[f] = (c[f] ?? 0) + 1;
    return c;
  }, [ofKind]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ofKind.filter(
      (l) =>
        matches(l, filter) &&
        (!q || [l.name, l.email, l.phone, l.city, l.place, l.address, l.about].some((v) => v?.toLowerCase().includes(q))),
    );
  }, [ofKind, filter, query]);

  const open = leads?.find((l) => l.id === openId) ?? null;

  return (
    <Flex direction="column" style={{ height: "100%", overflow: "hidden" }}>
      <Card borderBottom padding={4}>
        <Flex align="center" justify="space-between" gap={3} wrap="wrap">
          <Stack gap={2}>
            <Heading as="h1" size={2}>
              Leads
            </Heading>
            <Text size={1} muted>
              Requests from the booking and site-visit forms. Unfinished ones are people who gave their name and email but did not finish; they are deleted
              after 30 days. Finished ones that are not won are deleted 12 months after their last change.
            </Text>
          </Stack>
          <Flex gap={2} align="center">
            <TextInput icon={SearchIcon} placeholder="Search name, email, city…" value={query} onChange={(e) => setQuery(e.currentTarget.value)} />
            <Button icon={RefreshIcon} mode="ghost" text="Refresh" onClick={load} />
          </Flex>
        </Flex>
        <Flex gap={1} marginTop={4} wrap="wrap">
          {[{ value: "all" as const, title: "All requests" }, ...KINDS].map((k) => (
            <Button
              key={k.value}
              mode={kind === k.value ? "default" : "bleed"}
              tone={kind === k.value ? "primary" : "default"}
              fontSize={1}
              padding={2}
              text={`${k.title} ${kindCounts[k.value] ?? 0}`}
              onClick={() => setKind(k.value)}
            />
          ))}
        </Flex>
        <Flex gap={1} marginTop={2} wrap="wrap">
          {[...FORM_FILTERS, ...STATUSES].map((s, i) => (
            <Button
              style={i === FORM_FILTERS.length ? { marginLeft: 12 } : undefined}
              key={s.value}
              mode={filter === s.value ? "default" : "bleed"}
              tone={filter === s.value ? "primary" : "default"}
              fontSize={1}
              padding={2}
              text={`${s.title} ${counts[s.value] ?? 0}`}
              onClick={() => setFilter(s.value)}
            />
          ))}
        </Flex>
      </Card>

      <Grid gridTemplateColumns={open ? [1, 1, 2] : 1} style={{ flex: 1, minHeight: 0 }}>
        <Box style={{ overflow: "auto" }}>
          {error ? (
            <Card margin={4} padding={4} radius={2} tone="critical" border>
              <Text size={1}>{error}</Text>
            </Card>
          ) : !leads ? (
            <Flex justify="center" padding={6}>
              <Spinner muted />
            </Flex>
          ) : shown.length === 0 ? (
            <Box padding={5}>
              <Text muted size={1}>
                {leads.length ? "No requests match." : "No requests yet. They appear here as soon as someone gives a name and an email in the booking form."}
              </Text>
            </Box>
          ) : (
            <Stack>
              {shown.map((l) => (
                <Card
                  key={l.id}
                  as="button"
                  padding={4}
                  borderBottom
                  tone={l.id === openId ? "primary" : "default"}
                  selected={l.id === openId}
                  onClick={() => setOpenId(l.id === openId ? null : l.id)}
                  style={{ textAlign: "left", width: "100%" }}
                >
                  <Flex align="center" gap={3}>
                    <Stack gap={2} flex={1}>
                      <Text weight="semibold">{l.name}</Text>
                      <Text size={1} muted>
                        {(!l.finished
                          ? [`Stopped at: ${STEP[l.step]}`, l.phone, l.email]
                          : l.kind === "siteVisit"
                            ? [l.address, l.preferred_date && `Ideally ${day(l.preferred_date)}`, l.email]
                            : [l.project_type && TYPE[l.project_type], l.meeting && MEETING[l.meeting], when(l), l.email]
                        )
                          .filter(Boolean)
                          .join(" · ")}
                      </Text>
                    </Stack>
                    <Stack gap={2} style={{ textAlign: "right" }}>
                      <Flex gap={1} justify="flex-end">
                        <Badge tone={KIND[l.kind].tone}>{KIND[l.kind].title}</Badge>
                        {l.finished ? <Badge tone={STATUS[l.status].tone}>{STATUS[l.status].title}</Badge> : <Badge tone="default">Unfinished</Badge>}
                      </Flex>
                      <Text size={0} muted>
                        {date(l.created_at)}
                      </Text>
                    </Stack>
                  </Flex>
                </Card>
              ))}
            </Stack>
          )}
        </Box>
        {open && <LeadDetail key={open.id} lead={open} onSave={(patch) => save(open.id, patch)} onDelete={() => remove(open)} />}
      </Grid>
    </Flex>
  );
}

function LeadDetail({
  lead,
  onSave,
  onDelete,
}: {
  lead: LeadRow;
  onSave: (patch: { status?: LeadStatus; notes?: string | null }) => Promise<void>;
  onDelete: () => void;
}) {
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [saving, setSaving] = useState(false);
  const download = useAdminFile();
  const toast = useToast();
  const run = async (patch: Parameters<typeof onSave>[0]) => {
    setSaving(true);
    await onSave(patch);
    setSaving(false);
  };
  const visit = lead.kind === "siteVisit";
  const rows: [string, React.ReactNode][] = [
    ["Request", KIND[lead.kind].title],
    ["Email", <a key="e" href={`mailto:${lead.email}`}>{lead.email}</a>],
    ["Phone", lead.phone ? <a key="p" href={`tel:${lead.phone.replace(/\s/g, "")}`}>{lead.phone}</a> : null],
    ["Stopped at", lead.finished ? null : `${STEP[lead.step]} (last seen ${date(lead.updated_at)})`],
    ["Project", lead.project_type && !visit ? TYPE[lead.project_type] : null],
    [
      "Site",
      lead.address ? (
        <a key="a" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.address)}`} target="_blank" rel="noreferrer">
          {lead.address}
        </a>
      ) : null,
    ],
    ["Ideal date", lead.preferred_date ? `${day(lead.preferred_date)} (to agree by phone)` : null],
    ["Meeting", lead.meeting ? MEETING[lead.meeting] : null],
    ["Where", lead.meeting === "inPerson" ? lead.place : null],
    ["When", when(lead) && `${when(lead)}${lead.slot ? " (asked for: confirm by email)" : ""}`],
    ["City", lead.city],
    ["Language", lead.locale.toUpperCase()],
    ["Sent", date(lead.created_at)],
    ["From page", lead.source_page],
  ];
  return (
    <Card borderLeft padding={5} style={{ overflow: "auto" }}>
      <Stack gap={5}>
        <Heading as="h2" size={2}>
          {lead.name}
        </Heading>
        <Stack gap={3}>
          {rows
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <Flex key={k} gap={3}>
                <Box style={{ width: 96, flexShrink: 0 }}>
                  <Text size={1} muted>
                    {k}
                  </Text>
                </Box>
                <Text size={1}>{v}</Text>
              </Flex>
            ))}
        </Stack>
        {lead.files.length > 0 && (
          <Stack gap={2}>
            <Text size={1} weight="semibold">
              Files
            </Text>
            {lead.files.map((f) => (
              <Button
                key={f.path}
                mode="ghost"
                text={f.name}
                onClick={() =>
                  download(`leads/${lead.id}/file?path=${encodeURIComponent(f.path)}`, f.name).catch((e: Error) =>
                    toast.push({ status: "error", title: "Not downloaded", description: e.message }),
                  )
                }
              />
            ))}
          </Stack>
        )}
        {lead.about && (
          <Card padding={3} radius={2} tone="transparent" border>
            <Text size={1} style={{ whiteSpace: "pre-wrap" }}>
              {lead.about}
            </Text>
          </Card>
        )}
        <Stack gap={2}>
          <Text size={1} weight="semibold">
            Status
          </Text>
          <Select value={lead.status} disabled={saving} onChange={(e) => run({ status: e.currentTarget.value as LeadStatus })}>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.title}
              </option>
            ))}
          </Select>
        </Stack>
        <Stack gap={2}>
          <Text size={1} weight="semibold">
            Notes
          </Text>
          <TextArea rows={6} value={notes} onChange={(e) => setNotes(e.currentTarget.value)} placeholder="Calls, meetings, budget, next step…" />
          <Flex justify="flex-end">
            <Button text="Save notes" tone="primary" disabled={saving || notes === (lead.notes ?? "")} onClick={() => run({ notes: notes || null })} />
          </Flex>
        </Stack>
        <Card borderTop paddingTop={4}>
          <Flex align="center" justify="space-between" gap={3}>
            <Text size={1} muted>
              If this person asks to be forgotten
            </Text>
            <Button text="Delete" mode="ghost" tone="critical" disabled={saving} onClick={onDelete} />
          </Flex>
        </Card>
      </Stack>
    </Card>
  );
}
