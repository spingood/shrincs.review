import type { Kin } from './kin';
import { formatDate, plain } from './format';

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function dataUrl(src: string): Promise<string | null> {
  try {
    const blob = await (await fetch(src)).blob();
    return await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.onerror = no; r.readAsDataURL(blob); });
  } catch { return null; }
}

/** The whole Summary as one self-contained HTML file: images embedded, sources numbered, ready to print. */
export async function toBook(kin: Kin): Promise<string> {
  const { chapters, sources, meta } = kin.data;
  const used = [...new Set(chapters.flatMap((c) => c.blocks.flatMap((b) => (b.type === 'text' ? [...b.text.matchAll(/\{\{([^}]+)\}\}/g)].map((m) => m[1]) : []))))];
  const num = (id: string) => sources.findIndex((s) => s.id === id) + 1;
  const body: string[] = [];
  for (const c of chapters) {
    body.push(`<section><h2>${esc(c.title)}</h2><p class="r">${esc(c.range ?? '')}</p>`);
    for (const b of c.blocks) {
      if (b.type === 'text') body.push(`<p>${esc(plain(b.text.replace(/\{\{([^}]+)\}\}/g, '\u0001$1\u0002'))).replace(/\u0001([^\u0002]+)\u0002/g, (_, id: string) => (num(id) ? `<sup>${num(id)}</sup>` : ''))}</p>`);
      else if (b.type === 'quote') body.push(`<blockquote><p>${esc(b.original)}</p>${b.translation ? `<footer>${esc(b.translation)}</footer>` : ''}</blockquote>`);
      else { const a = kin.artifacts.get(b.artifactId); const src = a && (await dataUrl(a.image)); if (a && src) body.push(`<figure><img src="${src}" alt="${esc(a.title)}"><figcaption>${esc(b.caption ?? a.title)} ${esc(formatDate(a.date))}.</figcaption></figure>`); }
    }
    body.push('</section>');
  }
  const list = used.map((id) => kin.sources.get(id)).filter((s) => !!s).sort((a, b) => num(a.id) - num(b.id));
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(meta.title)}</title><style>
body{font:18px/1.65 Newsreader,Georgia,serif;max-width:660px;margin:9vh auto;padding:0 20px;color:#1a1b1e}h1{font-size:46px;line-height:1.05;font-weight:400;margin:0}h2{font-size:32px;font-weight:400;margin:3em 0 0}
.r,figcaption,footer,li{font:14px/1.5 system-ui,sans-serif;color:#5d6067}.r{margin:.2em 0 1.4em}sup{font:600 10px system-ui}figure{margin:2em 0;break-inside:avoid}img{max-width:100%;max-height:80vh;display:block;margin:auto}figcaption{margin-top:.7em;text-align:center}
blockquote{margin:2em 0;padding-left:1.3em;border-left:2px solid #d4d4d2;font-style:italic;font-size:21px;break-inside:avoid}blockquote p{margin:0}footer{margin-top:.5em;font-style:normal}li{margin:.5em 0}@media print{h2{break-after:avoid}body{margin:0 auto}}
</style><h1>${esc(meta.title)}</h1><p class="r">${esc(meta.subtitle ?? '')}</p>${body.join('\n')}<h2>Sources</h2><ol>${list.map((s) => `<li value="${num(s.id)}">${esc([s.title, s.citation, s.repository].filter(Boolean).join('. '))}</li>`).join('')}</ol>${meta.note ? `<p class="r">${esc(meta.note)}</p>` : ''}</html>`;
}
