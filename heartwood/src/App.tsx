import { lazy, Suspense, useEffect, useState } from 'react';
import { BookOpen, Clock, Database, Images, MapPin, Network, Search } from 'lucide-react';
import { AppProvider, useApp, type View } from './lib/store';
import { TreeView } from './views/TreeView';
import { ArtifactsView } from './views/ArtifactsView';
import { TimelineView } from './views/TimelineView';
import { SummaryView } from './views/SummaryView';
import { ProfilePanel } from './components/ProfilePanel';
import { ArtifactViewer } from './components/ArtifactViewer';
import { SearchDialog } from './components/SearchDialog';
import { DataDialog } from './components/DataDialog';
import { SourceCard } from './components/SourceCard';

const PlacesView = lazy(() => import('./views/PlacesView'));

const NAV: [View, string, typeof Network][] = [['tree', 'Tree', Network], ['artifacts', 'Artifacts', Images], ['timeline', 'Timeline', Clock], ['places', 'Places', MapPin], ['summary', 'Summary', BookOpen]];

export function App() { return <AppProvider><Shell /></AppProvider>; }

function Shell() {
  const { view, go, artifactId, personId, sourceId, kin } = useApp();
  const [search, setSearch] = useState(false);
  const [data, setData] = useState(false);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as Element).tagName ?? '');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setSearch(true); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, []);
  useEffect(() => { document.title = kin.data.meta.sample ? 'Heartwood family history' : `${kin.data.meta.title} – Heartwood`; }, [kin]);

  return (
    <div className="flex h-full flex-col">
      <header className="no-print relative z-10 flex h-[60px] flex-none items-center justify-between gap-3 border-b border-line bg-card px-4 sm:px-6">
        <button onClick={() => go('tree')} className="flex items-center gap-2.5 rounded-lg text-[16px] font-semibold tracking-[-0.01em]" aria-label="Heartwood, go to the tree"><Logo />Heartwood</button>
        <nav aria-label="Sections" className="seg absolute left-1/2 hidden -translate-x-1/2 md:inline-flex">{NAV.map(([v, label]) => <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>{label}</button>)}</nav>
        <div className="flex items-center gap-1">
          <button onClick={() => setSearch(true)} aria-label="Search" title="Search (/ or ⌘K)" className="flex h-9 items-center gap-2.5 rounded-[10px] px-2.5 text-[14px] text-mute transition-colors hover:bg-soft hover:text-ink lg:bg-soft lg:pr-2"><Search size={17} /><span className="hidden lg:inline">Search</span><kbd className="hidden rounded-md bg-card px-1.5 py-0.5 font-sans text-[12px] shadow-card lg:inline">⌘K</kbd></button>
          <button className="icon-btn" onClick={() => setData(true)} aria-label="Import or export data" title="Import or export data"><Database size={17} /></button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <main key={view} className="h-full anim-fade">
          {view === 'tree' && <TreeView />}
          {view === 'artifacts' && <ArtifactsView />}
          {view === 'timeline' && <TimelineView />}
          {view === 'places' && <Suspense fallback={<p className="p-10 text-mute">Drawing the map…</p>}><PlacesView /></Suspense>}
          {view === 'summary' && <SummaryView />}
        </main>
        {personId && <ProfilePanel />}
      </div>

      <nav aria-label="Sections" className="no-print fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {NAV.map(([v, label, Icon]) => <button key={v} aria-current={view === v ? 'page' : undefined} onClick={() => go(v)} className="flex h-[62px] flex-col items-center justify-center gap-1 text-[12px] font-medium text-mute transition-colors aria-[current=page]:text-ink"><Icon size={20} strokeWidth={view === v ? 2.3 : 1.8} />{label}</button>)}
      </nav>

      {artifactId && <ArtifactViewer key="viewer" />}
      {search && <SearchDialog onClose={() => setSearch(false)} />}
      {data && <DataDialog onClose={() => setData(false)} />}
      {sourceId && <SourceCard />}
    </div>
  );
}

const Logo = () => <svg width="26" height="26" viewBox="0 0 32 32" fill="none" strokeWidth="2.5" aria-hidden><circle cx="16" cy="16" r="14" stroke="var(--l0)" /><circle cx="15.2" cy="16.6" r="9.6" stroke="var(--l2)" /><circle cx="14.6" cy="17.1" r="5.2" stroke="var(--l3)" /><circle cx="14.3" cy="17.4" r="1.6" fill="var(--l1)" /></svg>;
