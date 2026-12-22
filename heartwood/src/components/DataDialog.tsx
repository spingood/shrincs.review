import { useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import { useApp } from '../lib/store';
import { checkArchive, gedcomToArchive } from '../lib/gedcom';
import { saveFile } from '../lib/save';
import { CloseButton, Modal } from './bits';

export function DataDialog({ onClose }: { onClose: () => void }) {
  const { kin, importArchive, resetArchive } = useApp();
  const [over, setOver] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const { meta, people, families, sources } = kin.data;

  const read = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      const isJson = /\.json$/i.test(file.name) || text.trimStart().startsWith('{');
      const a = isJson ? checkArchive(JSON.parse(text)) : gedcomToArchive(text, file.name.replace(/\.[^.]+$/, ''));
      const kept = importArchive(a);
      setMsg({ ok: true, text: `Loaded ${a.people.length.toLocaleString()} people and ${a.families.length.toLocaleString()} ${a.families.length === 1 ? 'family' : 'families'}. ${kept ? 'They are saved in this browser only.' : 'The file is too large to remember, so it will be gone after a reload.'}` });
    } catch (e) { setMsg({ ok: false, text: e instanceof SyntaxError ? 'This file is not valid JSON.' : (e as Error).message }); }
  };

  return (
    <Modal onClose={onClose} label="Your data" className="w-[min(520px,calc(100vw-24px))]">
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between"><h2 className="font-serif text-[28px] leading-tight">Your data</h2><CloseButton onClick={onClose} /></div>
        <p className="mt-1.5 text-mute">Now showing <b className="font-semibold text-ink">{meta.title}</b>: {people.length} people, {families.length} families, {sources.length} sources.</p>
        {meta.note && <p className="mt-2 text-[14px] text-mute">{meta.note}</p>}
        <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); void read(e.dataTransfer.files[0]); }}
          className={`mt-6 grid place-items-center gap-1 rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-colors focus-within:border-ink ${over ? 'border-ink bg-soft' : 'border-line hover:bg-soft'}`}>
          <Upload size={22} className="mb-1.5" /><span className="font-semibold">Import a GEDCOM or JSON file</span><span className="text-[14px] text-mute">Drop it here or click to choose. Nothing leaves your browser.</span>
          <input id="import-file" type="file" accept=".ged,.gedcom,.json" className="sr-only" onChange={(e) => { void read(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        {msg && <p role="status" className="mt-4 rounded-xl bg-soft px-4 py-3 text-[14.5px]"><b className="font-semibold">{msg.ok ? 'Done. ' : 'Couldn’t import that. '}</b>{msg.text}</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <button className="btn" onClick={async () => { if (!(await saveFile('family.json', JSON.stringify(kin.data, null, 2), 'application/json'))) setMsg({ ok: false, text: 'The file could not be saved from here.' }); }}><Download size={16} />Export JSON</button>
          {!meta.sample && <button className="btn" onClick={() => { resetArchive(); setMsg({ ok: true, text: 'The sample family is back.' }); }}><RotateCcw size={16} />Return to the sample</button>}
        </div>
      </div>
    </Modal>
  );
}
