/** Offer a file to the reader. Uses the host's download API when embedded somewhere that blocks plain downloads. */
interface Host { use?: (name: string) => Promise<{ save: (f: { filename: string; data: Blob }) => Promise<unknown> } | null> }
const host = () => (window as unknown as { claude?: Host }).claude;
export const embedded = () => Boolean(host()?.use) || window.self !== window.top;

export async function saveFile(filename: string, content: string, type: string): Promise<boolean> {
  const data = new Blob([content], { type });
  try {
    if (host()?.use) {
      const d = await host()!.use!('downloads');
      if (!d) return false;
      await d.save({ filename, data });
      return true;
    }
    const url = URL.createObjectURL(data);
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch { return false; }
}
