import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import { Globe, Layers } from 'lucide-react';
import { eventLine, hueOf, useApp } from '../lib/store';
import { formatDate, yearOf } from '../lib/format';
import { sessionPlace } from '../components/SearchDialog';
import { CloseButton, Empty, PersonChip } from '../components/bits';
import { EventIcon } from '../components/EventIcon';
import type { Place, StoryEvent } from '../lib/types';

const css = (name: string) => { const p = document.createElement('span'); p.style.color = `var(${name})`; document.body.append(p); const c = getComputedStyle(p).color; p.remove(); return c; };
/**
 * The atlas stores shapes on a sphere, so a few cross the date line and would smear
 * across a flat map. Unroll each ring to run continuously; drop the one that circles the pole.
 */
function flatten(g: GeoJSON.GeoJsonObject): GeoJSON.FeatureCollection {
  const list = g.type === 'FeatureCollection' ? (g as GeoJSON.FeatureCollection).features : [g as GeoJSON.Feature];
  const features = list.flatMap((f) => {
    const polys = f.geometry?.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry?.type === 'MultiPolygon' ? f.geometry.coordinates : [];
    const coordinates = polys.map((rings) => rings.map((ring) => {
      let shift = 0;
      return ring.map(([lng, lat], i) => { if (i) { const d = lng - ring[i - 1][0]; if (d > 180) shift -= 360; else if (d < -180) shift += 360; } return [lng + shift, lat]; });
    })).filter(([outer]) => Math.abs(outer[0][0] - outer.at(-1)![0]) < 1);
    return coordinates.length ? [{ type: 'Feature' as const, properties: {}, geometry: { type: 'MultiPolygon' as const, coordinates } }] : [];
  });
  return { type: 'FeatureCollection', features };
}
interface Pin { place: Place & { lat: number; lng: number }; events: StoryEvent[]; people: Set<string>; line: number }

export default function PlacesView() {
  const { kin, personId } = useApp();
  const el = useRef<HTMLDivElement>(null), map = useRef<L.Map | null>(null);
  const pins = useRef<L.LayerGroup | null>(null), routes = useRef<L.LayerGroup | null>(null), tiles = useRef<L.TileLayer | null>(null);
  const [zoomed, setZoomed] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [street, setStreet] = useState<'off' | 'on' | 'failed'>('off');
  const [lines, setLines] = useState(true);
  const years = useMemo(() => kin.events.filter((e) => e.placeId).map((e) => yearOf(e.date)!).filter(Boolean), [kin]);
  const min = Math.floor(Math.min(...years, 2000) / 10) * 10, max = Math.max(min + 20, Math.ceil(Math.max(...years, 0) / 10) * 10);
  const [range, setRange] = useState<[number, number]>([min, max]);
  useEffect(() => setRange([min, max]), [min, max]);
  const inRange = useCallback((e: StoryEvent) => { const y = yearOf(e.date)!; return y >= range[0] && y <= range[1]; }, [range]);

  const active = useMemo<Pin[]>(() => kin.data.places.flatMap((place) => {
    if (typeof place.lat !== 'number' || typeof place.lng !== 'number') return [];
    const events = kin.events.filter((e) => (e.placeId === place.id || e.fromPlaceId === place.id) && inRange(e));
    if (!events.length) return [];
    const tally = new Map<number, number>();
    events.forEach((e) => { const l = eventLine(kin, e.personIds); tally.set(l, (tally.get(l) ?? 0) + 1); });
    return [{ place: place as Pin['place'], events, people: new Set(events.flatMap((e) => e.personIds)), line: [...tally].sort((a, b) => b[1] - a[1])[0][0] }];
  }), [kin, inRange]);

  const home = useCallback((pinsNow: Pin[], animate = true) => {
    if (map.current && pinsNow.length) map.current.fitBounds(L.latLngBounds(pinsNow.map((p) => [p.place.lat, p.place.lng])), { paddingTopLeft: [50, 90], paddingBottomRight: [50, 150], maxZoom: 7, animate });
  }, []);

  useEffect(() => {
    const m = L.map(el.current!, { zoomControl: false, minZoom: 2, maxZoom: 16, zoomSnap: 0.5, worldCopyJump: false, maxBounds: [[-75, -200], [85, 200]], attributionControl: false });
    L.control.attribution({ prefix: '<a href="https://leafletjs.com">Leaflet</a>' }).addAttribution('Land: Natural Earth').addTo(m);
    L.control.zoom({ position: 'topright' }).addTo(m);
    m.createPane('routes').style.zIndex = '450';
    routes.current = L.layerGroup().addTo(m); pins.current = L.layerGroup().addTo(m);
    map.current = m;
    home(active, false);
    m.on('zoomend', () => setZoomed((n) => n + 1));
    m.on('click', () => setSel(null));
    // A bundled outline map: it works offline, needs no key, and takes on the app's own colours.
    // A finer coastline is fetched only once someone zooms in far enough to need it.
    let land: L.GeoJSON | null = null, gone = false, fine = false;
    const paint = () => land?.setStyle({ fillColor: css('--land'), color: css('--bg'), weight: fine ? 0 : 1, fillOpacity: 1 });
    const draw = (j: unknown, key: string) => {
      if (gone) return;
      const topo = (j as { default: Topology }).default;
      land?.remove();
      land = L.geoJSON(flatten(feature(topo, topo.objects[key])), { interactive: false, renderer: L.canvas({ padding: 0.4 }) } as L.GeoJSONOptions).addTo(m);
      paint();
    };
    void import('world-atlas/countries-50m.json').then((j) => { if (!fine) draw(j, 'countries'); });
    const refine = () => { if (fine || m.getZoom() < 7) return; void import('world-atlas/land-10m.json').then((j) => { fine = true; draw(j, 'land'); }); m.off('zoomend', refine); };
    m.on('zoomend', refine);
    const mq = matchMedia('(prefers-color-scheme: dark)'), mo = new MutationObserver(paint);
    mq.addEventListener('change', paint); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const ro = new ResizeObserver(() => m.invalidateSize({ animate: false })); ro.observe(el.current!);
    return () => { gone = true; mq.removeEventListener('change', paint); mo.disconnect(); ro.disconnect(); m.remove(); map.current = null; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Markers: anything closer than a thumb's width at this zoom is folded into one cluster.
  useEffect(() => {
    const m = map.current; if (!m) return;
    pins.current!.clearLayers();
    const left = [...active].sort((a, b) => Number(b.place.id === sel) - Number(a.place.id === sel) || b.events.length - a.events.length);
    while (left.length) {
      const head = left.shift()!, at = m.project([head.place.lat, head.place.lng]);
      const near = m.getZoom() >= 13 ? [] : left.filter((p) => m.project([p.place.lat, p.place.lng]).distanceTo(at) < 46);
      near.forEach((p) => left.splice(left.indexOf(p), 1));
      const group = [head, ...near], many = group.length > 1, count = group.reduce((n, p) => n + p.events.length, 0);
      const name = head.place.name.split(',')[0];
      const node = document.createElement('div');
      node.className = `pin ${many ? 'many' : ''} ${group.some((p) => p.place.id === sel) ? 'sel' : ''}`;
      Object.entries(hueOf(head.line)).forEach(([k, v]) => node.style.setProperty(k, String(v)));
      const b = document.createElement('b'), s = document.createElement('span');
      b.textContent = String(count); s.textContent = many ? `${name} +${near.length}` : name;
      node.append(b, s);
      const label = many ? `${group.map((p) => p.place.name.split(',')[0]).join(', ')}: ${count} events. Zoom in.` : `${head.place.name}: ${count} events`;
      const ll = many ? L.latLngBounds(group.map((p) => [p.place.lat, p.place.lng])).getCenter() : L.latLng(head.place.lat, head.place.lng);
      L.marker(ll, { icon: L.divIcon({ html: node, className: '', iconSize: [44, 44] }), title: label, alt: label, keyboard: true, riseOnHover: true })
        .on('click', (e) => { L.DomEvent.stopPropagation(e); if (many) m.flyToBounds(L.latLngBounds(group.map((p) => [p.place.lat, p.place.lng])), { padding: [130, 130], duration: 0.7, maxZoom: 14 }); else setSel(head.place.id); })
        .addTo(pins.current!);
    }
  }, [active, zoomed, sel]);

  // Journeys, drawn as shallow arcs in the colour of the line that made them.
  useEffect(() => {
    if (!map.current) return;
    routes.current!.clearLayers();
    if (!lines) return;
    for (const e of kin.data.events) {
      const a = e.fromPlaceId && kin.places.get(e.fromPlaceId), b = e.placeId && kin.places.get(e.placeId);
      if (!a || !b || a.lat === undefined || b.lat === undefined || a.lng === undefined || b.lng === undefined || !inRange(e)) continue;
      const pts = Array.from({ length: 41 }, (_, i): [number, number] => { const t = i / 40; return [a.lat! + (b.lat! - a.lat!) * t + Math.sin(Math.PI * t) * Math.abs(b.lng! - a.lng!) * 0.13, a.lng! + (b.lng! - a.lng!) * t]; });
      L.polyline(pts, { pane: 'routes', color: css(`--l${Math.max(0, eventLine(kin, e.personIds)) % 4}`), weight: 2.2, opacity: 0.75, dashArray: '1 7', lineCap: 'round' }).bindTooltip(`${yearOf(e.date)}: ${e.title.replace(/[<>&]/g, '')}`, { sticky: true }).addTo(routes.current!);
    }
  }, [kin, inRange, lines]);

  useEffect(() => {
    const m = map.current; if (!m) return;
    if (street !== 'on') { tiles.current?.remove(); tiles.current = null; return; }
    let ok = false;
    tiles.current = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 16, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' })
      .on('tileload', () => { ok = true; }).on('tileerror', () => { if (!ok) setStreet('failed'); }).addTo(m);
  }, [street]);

  const goTo = useCallback((id: string) => { const p = kin.places.get(id); if (!p || p.lat === undefined || p.lng === undefined) return; setSel(id); map.current?.flyTo([p.lat, p.lng], Math.max(9, map.current.getZoom()), { duration: 0.9 }); }, [kin]);
  useEffect(() => {
    const on = () => { if (sessionPlace.id) { const id = sessionPlace.id; sessionPlace.id = null; setTimeout(() => goTo(id), 60); } };
    on(); addEventListener('heartwood:place', on);
    return () => removeEventListener('heartwood:place', on);
  }, [goTo]);

  const bins = useMemo(() => { const n = Math.max(1, (max - min) / 10), b = Array<number>(n).fill(0); years.forEach((y) => b[Math.min(n - 1, Math.floor((y - min) / 10))]++); const p = Math.max(...b); return b.map((v) => Math.sqrt(v / p)); }, [years, min, max]);
  const current = active.find((p) => p.place.id === sel);
  const stories = current?.events.filter((e) => kin.data.events.includes(e)) ?? [];
  const nameless = kin.data.places.length > 0 && !kin.data.places.some((p) => p.lat !== undefined);
  const mr = personId ? 'md:mr-[472px]' : '';

  return (
    <div className="relative h-full overflow-hidden">
      <h1 className="sr-only">Places</h1>
      <div ref={el} className="absolute inset-0 z-0" aria-label="Map of family places" />
      {(nameless || !kin.data.places.length) && <div className="absolute inset-0 grid place-items-center"><div className="rounded-2xl bg-card px-8 shadow-float"><Empty title="No mapped places">None of the places in this file have coordinates. Add lat and lng to each place to see it here.</Empty></div></div>}

      <div className="pointer-events-none absolute left-0 right-14 top-0 flex flex-wrap items-center gap-2 p-4 sm:px-6">
        <div className="pointer-events-auto flex flex-wrap gap-2">
          <button className="btn" onClick={() => { setSel(null); home(active); }}><Globe size={16} />{active.length} {active.length === 1 ? 'place' : 'places'}</button>
          <button className={`btn ${lines ? '' : 'opacity-60'}`} aria-pressed={lines} onClick={() => setLines(!lines)}>Journeys {lines ? 'on' : 'off'}</button>
          <button className="btn" aria-pressed={street === 'on'} onClick={() => setStreet(street === 'on' ? 'off' : 'on')}><Layers size={16} />{street === 'on' ? 'Outline map' : 'Street map'}</button>
        </div>
        {street === 'failed' && <p role="status" className="rounded-xl bg-card px-3 py-2 text-[14px] shadow-card">Street tiles can’t load here, so this is the outline map.</p>}
      </div>

      {current && (
        <section key={current.place.id} aria-label={current.place.name} className="anim-rise scroll absolute inset-x-3 bottom-[210px] z-10 max-h-[40%] rounded-2xl bg-card p-5 shadow-float md:inset-x-auto md:bottom-auto md:left-6 md:top-[76px] md:max-h-[calc(100%-250px)] md:w-[360px]">
          <div className="flex items-start justify-between gap-2"><h2 className="font-serif text-[25px] leading-tight">{current.place.name}</h2><div className="-mr-2 -mt-1"><CloseButton onClick={() => setSel(null)} label="Close place" /></div></div>
          <p className="mt-1 text-[14px] text-mute">{current.place.country} · {current.events.length} events · {current.people.size} people</p>
          {current.place.note && <p className="mt-3 font-serif text-[17px] leading-relaxed">{current.place.note}</p>}
          {stories.length > 0 && <ol className="mt-5 space-y-4">{stories.map((e) => <li key={e.id} className="flex gap-3" style={hueOf(eventLine(kin, e.personIds))}><span className="mt-0.5" style={{ color: 'var(--c)' }}><EventIcon type={e.type} /></span><div><p className="font-medium leading-snug">{e.title}</p><p className="text-[13.5px] text-mute">{formatDate(e.date)}</p></div></li>)}</ol>}
          <h3 className="mb-2.5 mt-5 text-[13.5px] font-semibold text-mute">People</h3>
          <div className="flex flex-wrap gap-1.5">{[...current.people].slice(0, 14).map((id) => <PersonChip key={id} id={id} />)}{current.people.size > 14 && <span className="self-center pl-1 text-[14px] text-mute">and {current.people.size - 14} more</span>}</div>
        </section>)}

      {years.length > 0 && <div className={`absolute inset-x-3 bottom-[76px] z-10 rounded-2xl bg-card px-5 pb-4 pt-3.5 shadow-float transition-[margin] md:inset-x-6 md:bottom-7 md:mx-auto md:max-w-[720px] ${mr}`}>
        <div className="flex items-baseline justify-between"><p className="font-serif text-[21px] tabular-nums">{range[0]} – {range[1]}</p>
          <button className="text-[14px] font-medium text-mute underline-offset-4 hover:text-ink hover:underline disabled:invisible" disabled={range[0] === min && range[1] === max} onClick={() => setRange([min, max])}>All years</button></div>
        <div className="mx-[10px] mt-1.5 flex h-9 items-end gap-px" aria-hidden>{bins.map((h, i) => { const y = min + i * 10, on = y + 9 >= range[0] && y <= range[1]; return <span key={i} className="flex-1 rounded-t-[3px] transition-colors" style={{ height: `${Math.max(h * 100, 4)}%`, background: on ? 'var(--ink)' : 'var(--line)', opacity: on ? 0.75 : 1 }} />; })}</div>
        <div className="relative h-5">
          <div className="absolute inset-x-[10px] top-2 h-1 rounded-full bg-line"><div className="absolute inset-y-0 rounded-full bg-ink" style={{ left: `${((range[0] - min) / (max - min)) * 100}%`, right: `${100 - ((range[1] - min) / (max - min)) * 100}%` }} /></div>
          <input id="from-year" type="range" className="range" aria-label="From year" min={min} max={max} value={range[0]} onChange={(e) => setRange(([, b]) => [Math.min(Number(e.target.value), b - 10), b])} />
          <input id="to-year" type="range" className="range" aria-label="To year" min={min} max={max} value={range[1]} onChange={(e) => setRange(([a]) => [a, Math.max(Number(e.target.value), a + 10)])} />
        </div>
      </div>}
    </div>
  );
}
