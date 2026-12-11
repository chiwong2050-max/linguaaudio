'use client';

import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Database,
  StickyNote,
  Send,
  Clock,
  BarChart3,
  ShieldAlert,
  MessageSquare,
  Lightbulb,
  ScrollText,
  Download,
  Check,
  X,
  Trash2,
  Eye,
  RefreshCw,
} from 'lucide-react';

type AdminTab = 'stats' | 'content' | 'broken' | 'reports' | 'feedback' | 'kindness' | 'audit';

const TABS: { key: AdminTab; label: string; icon: any }[] = [
  { key: 'stats', label: 'Overview', icon: BarChart3 },
  { key: 'content', label: 'Content', icon: Database },
  { key: 'broken', label: 'Broken stations', icon: ShieldAlert },
  { key: 'reports', label: 'Reports', icon: MessageSquare },
  { key: 'feedback', label: 'Feedback', icon: Send },
  { key: 'kindness', label: 'Kindness notes', icon: Lightbulb },
  { key: 'audit', label: 'Audit log', icon: ScrollText },
];

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('stats');
  const qc = useQueryClient();
  const [origin, setOrigin] = useState('');

  useEffect(() => setOrigin(window.location.origin), []);

  const me = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await fetch('/api/me');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const isAdmin = me.data?.user?.role === 'admin';

  const stats = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await fetch('/api/admin');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    enabled: isAdmin,
  });

  const data = useQuery({
    queryKey: ['admin-data'],
    queryFn: async () => {
      const res = await fetch('/api/admin/data');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    enabled: isAdmin,
  });

  const act = useMutation({
    mutationFn: async (body: object) => {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || `HTTP ${res.status}`);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-data'] });
      qc.invalidateQueries({ queryKey: ['admin-stats'] });
    },
  });

  if (me.isLoading) return <div className="max-w-4xl mx-auto px-4 py-6">Loading…</div>;

  if (!me.data?.user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          Please{' '}
          <a href="/account/signin" className="underline">
            sign in
          </a>{' '}
          with an admin account.
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          This area is for administrators only.
        </p>
      </div>
    );
  }

  const s = stats.data?.stats || {};

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin</h1>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Admin sections"
        className="flex flex-wrap gap-1 border-b border-gray-200 dark:border-gray-800"
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-2 text-sm font-medium border-b-2 -mb-px inline-flex items-center gap-1.5 ${
              tab === t.key
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <t.icon size={14} aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'stats' && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard label="Stations (total)" value={s.stations_total} />
            <StatCard label="Working" value={s.stations_working} />
            <StatCard label="Broken" value={s.stations_broken} />
            <StatCard label="Stories" value={s.stories} />
            <StatCard label="Podcasts" value={s.podcasts} />
            <StatCard label="Favourites" value={s.favourites} />
            <StatCard label="Plays (7 days)" value={s.plays_7d} />
            <StatCard label="Open reports" value={s.reports_open} />
          </div>
          <ImportSection origin={origin} />
        </section>
      )}

      {/* Content management */}
      {tab === 'content' && <ContentManager act={act} />}

      {/* Broken stations */}
      {tab === 'broken' && (
        <section className="space-y-2">
          <h2 className="text-lg font-semibold">
            Broken stations ({data.data?.broken?.length || 0})
          </h2>
          {data.data?.broken?.map((st: any) => (
            <div
              key={st.id}
              className="border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex flex-wrap items-center gap-2"
            >
              <div className="flex-1 min-w-[12rem]">
                <p className="font-medium text-sm">{st.name}</p>
                <p className="text-xs text-gray-500">
                  {st.country || 'Unknown'} · {st.fail_count} failures
                  {st.last_checked_at ? (
                    <>
                      {' · last checked '}
                      <DateTime value={st.last_checked_at} />
                    </>
                  ) : (
                    ' · never checked'
                  )}
                </p>
              </div>
              <button
                onClick={() => act.mutate({ action: 'recheck-station', stationId: st.id })}
                className="inline-flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <RefreshCw size={12} /> Re-check
              </button>
              <button
                onClick={() => act.mutate({ action: 'hide-station', stationId: st.id })}
                className="inline-flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <Eye size={12} /> Hide
              </button>
              <button
                onClick={() => act.mutate({ action: 'delete-station', stationId: st.id })}
                className="inline-flex items-center gap-1 border border-red-300 text-red-600 rounded-full px-3 py-1.5 text-xs hover:bg-red-50 dark:hover:bg-red-950"
              >
                <Trash2 size={12} /> Delete
              </button>
            </div>
          ))}
          {data.data?.broken?.length === 0 && (
            <p className="text-gray-500 text-sm">No broken stations. </p>
          )}
        </section>
      )}

      {/* Reports and takedowns */}
      {tab === 'reports' && (
        <section className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-semibold">
              Open reports ({data.data?.reports?.length || 0})
            </h2>
            <a
              href="/api/admin/data?export=reports"
              className="inline-flex items-center gap-1 text-sm underline text-indigo-600 dark:text-indigo-400"
            >
              <Download size={14} /> Export CSV
            </a>
          </div>
          <p className="text-xs text-gray-500">
            Takedown requests hide the station immediately until reviewed here.
          </p>
          {data.data?.reports?.map((r: any) => (
            <div
              key={r.id}
              className="border border-gray-200 dark:border-gray-800 rounded-xl p-3 space-y-1"
            >
              <p className="text-sm">
                <span
                  className={`font-medium ${r.type === 'takedown' ? 'text-red-600 dark:text-red-400' : ''}`}
                >
                  {r.type}
                </span>{' '}
                {r.station_name ? `— ${r.station_name}` : ''}
              </p>
              {r.message && <p className="text-sm text-gray-600 dark:text-gray-400">{r.message}</p>}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => act.mutate({ action: 'hide-station', stationId: r.station_id })}
                  disabled={!r.station_id}
                  className="inline-flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40"
                >
                  <Eye size={12} /> Hide station
                </button>
                <button
                  onClick={() => act.mutate({ action: 'delete-station', stationId: r.station_id })}
                  disabled={!r.station_id}
                  className="inline-flex items-center gap-1 border border-red-300 text-red-600 rounded-full px-3 py-1.5 text-xs hover:bg-red-50 dark:hover:bg-red-950 disabled:opacity-40"
                >
                  <Trash2 size={12} /> Delete station
                </button>
                <button
                  onClick={() => act.mutate({ action: 'resolve-report', reportId: r.id })}
                  className="inline-flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Check size={12} /> Resolve
                </button>
                <button
                  onClick={() => act.mutate({ action: 'dismiss-report', reportId: r.id })}
                  className="inline-flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X size={12} /> Dismiss
                </button>
              </div>
            </div>
          ))}
          {data.data?.reports?.length === 0 && (
            <p className="text-gray-500 text-sm">No open reports.</p>
          )}
        </section>
      )}

      {/* Feedback */}
      {tab === 'feedback' && (
        <section className="space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-semibold">Feedback</h2>
            <a
              href="/api/admin/data?export=feedback"
              className="inline-flex items-center gap-1 text-sm underline text-indigo-600 dark:text-indigo-400"
            >
              <Download size={14} /> Export CSV
            </a>
          </div>
          {data.data?.feedback?.map((f: any) => (
            <div
              key={f.id}
              className="border border-gray-200 dark:border-gray-800 rounded-xl p-3 space-y-1"
            >
              <p className="text-sm">
                <span className="font-medium">{f.type}</span>
                {f.page ? ` — ${f.page}` : ''} {f.contact ? `· ${f.contact}` : ''}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">{f.message}</p>
              {f.status === 'open' && (
                <button
                  onClick={() => act.mutate({ action: 'resolve-feedback', feedbackId: f.id })}
                  className="inline-flex items-center gap-1 border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <Check size={12} /> Mark resolved
                </button>
              )}
            </div>
          ))}
          {data.data?.feedback?.length === 0 && (
            <p className="text-gray-500 text-sm">No feedback yet.</p>
          )}
        </section>
      )}

      {/* Kindness notes editor */}
      {tab === 'kindness' && <KindnessEditor suggestions={data.data?.suggestions || []} />}

      {/* Audit log */}
      {tab === 'audit' && (
        <section className="space-y-1">
          <h2 className="text-lg font-semibold">Audit log</h2>
          {data.data?.audit?.map((a: any) => (
            <p key={a.id} className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">{a.action}</span>
              {a.detail ? ` — ${a.detail}` : ''} · <DateTime value={a.created_at} />
            </p>
          ))}
          {data.data?.audit?.length === 0 && (
            <p className="text-gray-500 text-sm">No entries yet.</p>
          )}
        </section>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value?: number }) {
  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-3">
      <p className="text-2xl font-bold">{value !== undefined ? value.toLocaleString() : '—'}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}

function ImportSection({ origin }: { origin: string }) {
  const [importState, setImportState] = useState<Record<string, string>>({});
  const [selectedCountry, setSelectedCountry] = useState('');
  const [storyLanguage, setStoryLanguage] = useState('');
  const [storyGenre, setStoryGenre] = useState('');
  const [podcastFeed, setPodcastFeed] = useState('');

  const countries = useQuery({
    queryKey: ['countries-admin'],
    queryFn: async () => {
      const res = await fetch('/api/taxonomy?type=countries');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const runs = useQuery({
    queryKey: ['import-runs'],
    queryFn: async () => {
      const res = await fetch('/api/admin/import-runs');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
    refetchInterval: 10000,
  });

  const runImport = async (kind: string, body: object) => {
    setImportState((s) => ({ ...s, [kind]: 'Importing… this can take a minute' }));
    try {
      const res = await fetch(`/api/admin/import-${kind}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || `HTTP ${res.status}`);
      setImportState((s) => ({ ...s, [kind]: `Done — added ${d.added}` }));
      runs.refetch();
    } catch (e: any) {
      setImportState((s) => ({ ...s, [kind]: `Failed: ${e.message}` }));
    }
  };

  return (
    <div className="space-y-3 border-t border-gray-200 dark:border-gray-800 pt-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <Database size={18} aria-hidden /> Import content
      </h2>
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          aria-label="Country"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
        >
          <option value="">All countries</option>
          {countries.data?.items?.map((c: any) => (
            <option key={c.code} value={c.code}>
              {c.name} ({c.station_count})
            </option>
          ))}
        </select>
        <ImportButton
          label="Import stations"
          state={importState.stations}
          onClick={() =>
            runImport('stations', selectedCountry ? { countrycode: selectedCountry } : {})
          }
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={storyLanguage}
          onChange={(e) => setStoryLanguage(e.target.value)}
          placeholder="Language (e.g. English)"
          aria-label="Story language"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
        />
        <input
          value={storyGenre}
          onChange={(e) => setStoryGenre(e.target.value)}
          placeholder="Genre (e.g. Fiction)"
          aria-label="Story genre"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
        />
        <ImportButton
          label="Import stories"
          state={importState.stories}
          onClick={() =>
            runImport('stories', {
              limit: 40,
              language: storyLanguage || undefined,
              genre: storyGenre || undefined,
            })
          }
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={podcastFeed}
          onChange={(e) => setPodcastFeed(e.target.value)}
          placeholder="Podcast RSS feed URL"
          aria-label="Podcast feed URL"
          className="flex-1 min-w-[240px] border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm"
        />
        <ImportButton
          label="Import podcast"
          state={importState.podcastFeed}
          onClick={() => runImport('podcasts', { feedUrl: podcastFeed })}
        />
      </div>
      <ImportButton
        label="Import podcasts from iTunes Search"
        state={importState.podcasts}
        onClick={() => runImport('podcasts', { term: 'kindness' })}
      />

      <details className="text-sm border border-gray-200 dark:border-gray-800 rounded-lg p-3">
        <summary className="font-medium cursor-pointer flex items-center gap-2">
          <Clock size={14} aria-hidden /> Cron URLs (protected)
        </summary>
        <div className="pt-3 space-y-2 text-gray-600 dark:text-gray-400">
          <pre className="bg-gray-100 dark:bg-gray-800 rounded p-2 overflow-x-auto text-xs">
            {`curl -X POST "${origin}/api/admin/cron-import" -H "Authorization: Bearer $CRON_SECRET"`}
          </pre>
          <pre className="bg-gray-100 dark:bg-gray-800 rounded p-2 overflow-x-auto text-xs">
            {`curl -X POST "${origin}/api/admin/cron-podcasts" -H "Authorization: Bearer $CRON_SECRET"`}
          </pre>
          <pre className="bg-gray-100 dark:bg-gray-800 rounded p-2 overflow-x-auto text-xs">
            {`curl -X POST "${origin}/api/admin/cron-health" -H "Authorization: Bearer $CRON_SECRET"`}
          </pre>
        </div>
      </details>

      {runs.data?.runs?.length > 0 && (
        <div className="text-sm text-gray-500 space-y-1 pt-2">
          <p className="font-medium">Recent import runs</p>
          {runs.data.runs.slice(0, 5).map((r: any) => (
            <p key={r.id}>
              {r.source}: added {r.added}, updated {r.updated}, failed {r.failed}
              {r.notes ? ` — ${r.notes}` : ''}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function KindnessEditor({ suggestions }: { suggestions: any[] }) {
  const qc = useQueryClient();
  const [note, setNote] = useState({ title: '', body: '', sortOrder: 0 });
  const [noteState, setNoteState] = useState<'idle' | 'sent' | 'error'>('idle');

  const notes = useQuery({
    queryKey: ['admin-kindness'],
    queryFn: async () => {
      const res = await fetch('/api/admin/kindness');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  const save = useMutation({
    mutationFn: async (body: object) => {
      const res = await fetch('/api/admin/kindness', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-kindness'] });
      setNoteState('sent');
      setNote({ title: '', body: '', sortOrder: 0 });
    },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/admin/kindness?id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-kindness'] }),
  });

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <StickyNote size={18} aria-hidden /> Kindness notes
      </h2>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(note);
        }}
        className="space-y-2 border border-gray-200 dark:border-gray-800 rounded-xl p-4"
      >
        <input
          required
          value={note.title}
          onChange={(e) => setNote({ ...note, title: e.target.value })}
          placeholder="Title"
          aria-label="Note title"
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm"
        />
        <textarea
          required
          rows={3}
          value={note.body}
          onChange={(e) => setNote({ ...note, body: e.target.value })}
          placeholder="A short kind reflection…"
          aria-label="Note body"
          className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm"
        />
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm flex items-center gap-1">
            Order
            <input
              type="number"
              value={note.sortOrder}
              onChange={(e) => setNote({ ...note, sortOrder: Number(e.target.value) })}
              aria-label="Sort order"
              className="w-16 border border-gray-300 dark:border-gray-700 rounded px-2 py-1 bg-transparent text-sm"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1 bg-indigo-600 text-white rounded-full px-4 py-2 text-sm font-medium hover:bg-indigo-700"
          >
            <Send size={14} /> Publish
          </button>
          {noteState === 'sent' && (
            <span className="text-sm text-green-700 dark:text-green-400">Saved.</span>
          )}
        </div>
      </form>

      <div className="space-y-2">
        {notes.data?.notes?.map((n: any) => (
          <div
            key={n.id}
            className="border border-gray-200 dark:border-gray-800 rounded-xl p-3 flex flex-wrap items-center gap-2"
          >
            <div className="flex-1 min-w-[12rem]">
              <p className="font-medium text-sm">{n.title}</p>
              <p className="text-xs text-gray-500">order {n.sort_order}</p>
            </div>
            <label className="text-xs flex items-center gap-1">
              <input
                type="checkbox"
                checked={n.published}
                onChange={(e) =>
                  save.mutate({
                    id: n.id,
                    title: n.title,
                    body: n.body,
                    published: e.target.checked,
                    sortOrder: n.sort_order,
                  })
                }
              />
              Published
            </label>
            <button
              onClick={() => remove.mutate(n.id)}
              aria-label={`Delete ${n.title}`}
              className="text-red-600 dark:text-red-400"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {suggestions.length > 0 && (
        <div className="space-y-2 border-t border-gray-200 dark:border-gray-800 pt-4">
          <h3 className="font-medium text-sm">Visitor suggestions for review</h3>
          {suggestions.map((sg: any) => (
            <p key={sg.id} className="text-sm text-gray-600 dark:text-gray-400">
              “{sg.idea}”
            </p>
          ))}
        </div>
      )}
    </section>
  );
}

function ImportButton({
  label,
  state,
  onClick,
}: {
  label: string;
  state?: string;
  onClick: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={onClick}
        className="border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        {label}
      </button>
      {state && <span className="text-sm text-gray-500">{state}</span>}
    </div>
  );
}

/** Renders a timestamp only after mount (avoids hydration mismatch). */
function DateTime({ value }: { value: string }) {
  const [label, setLabel] = useState('');
  useEffect(() => setLabel(new Date(value).toLocaleString()), [value]);
  if (!label) return <span>—</span>;
  return <span>{label}</span>;
}

/** Content manager: list, search, edit, hide and delete the main content types. */
function ContentManager({ act }: { act: any }) {
  const [type, setType] = useState<'stations' | 'stories' | 'podcasts'>('stations');
  const [q, setQ] = useState('');

  const content = useQuery({
    queryKey: ['admin-content', type, q],
    queryFn: async () => {
      const res = await fetch(`/api/admin/data?content=${type}&q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    },
  });

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">Manage content</h2>
      <div className="flex flex-wrap gap-2 items-center">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as typeof type)}
          aria-label="Content type"
          className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm min-h-[44px]"
        >
          <option value="stations">Stations</option>
          <option value="stories">Stories</option>
          <option value="podcasts">Podcasts</option>
        </select>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name…"
          aria-label="Search content"
          className="flex-1 min-w-[200px] border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm min-h-[44px]"
        />
      </div>

      {content.isLoading && <p className="text-gray-500 text-sm">Loading…</p>}
      {content.data?.content?.length === 0 && (
        <p className="text-gray-500 text-sm">Nothing found.</p>
      )}

      {content.data?.content?.map((item: any) => (
        <ContentRow key={item.id} item={item} type={type} act={act} />
      ))}
    </section>
  );
}

function ContentRow({ item, type, act }: { item: any; type: string; act: any }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.name || item.title || '');

  const isStation = type === 'stations';
  const isStory = type === 'stories';
  const label = item.name || item.title;

  return (
    <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-3 space-y-2">
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isStation) {
              act.mutate({ action: 'edit-station', stationId: item.id, name: title });
            } else if (isStory) {
              act.mutate({ action: 'edit-story', storyId: item.id, title });
            } else {
              act.mutate({ action: 'edit-podcast', podcastId: item.id, title });
            }
            setEditing(false);
          }}
          className="flex gap-2"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            aria-label="New name"
            className="flex-1 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm min-h-[44px]"
          />
          <button type="submit" className="bg-indigo-600 text-white rounded-full px-4 py-2 text-sm">
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="border rounded-full px-4 py-2 text-sm"
          >
            Cancel
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex-1 min-w-[12rem]">
            <p className="font-medium text-sm">{label}</p>
            <p className="text-xs text-gray-500">
              {item.country || item.author || item.publisher || ''}
              {item.is_broken ? ' · hidden (broken)' : ''}
              {item.explicit ? ' · explicit' : ''}
            </p>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Rename
          </button>
          {isStation && (
            <>
              <button
                onClick={() =>
                  act.mutate({
                    action: item.is_broken ? 'unbreak-station' : 'hide-station',
                    stationId: item.id,
                  })
                }
                className="border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {item.is_broken ? 'Unhide' : 'Hide'}
              </button>
              <button
                onClick={() =>
                  act.mutate({
                    action: 'feature-station',
                    stationId: item.id,
                    featured: !item.is_featured,
                  })
                }
                className="border rounded-full px-3 py-1.5 text-xs hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {item.is_featured ? 'Unfeature' : 'Feature'}
              </button>
            </>
          )}
          <button
            onClick={() => {
              if (isStation) act.mutate({ action: 'delete-station', stationId: item.id });
              else if (isStory) act.mutate({ action: 'delete-story', storyId: item.id });
              else act.mutate({ action: 'delete-podcast', podcastId: item.id });
            }}
            className="border border-red-300 text-red-600 rounded-full px-3 py-1.5 text-xs hover:bg-red-50 dark:hover:bg-red-950"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
