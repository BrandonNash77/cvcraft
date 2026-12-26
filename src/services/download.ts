import { tr } from '../i18n';
/** Saves a file. Inside a sandboxed artifact the host provides the download; elsewhere a link is used. */
type Host = { use(name: 'downloads'): Promise<{ save(f: { filename: string; data: Blob }): Promise<unknown> } | null> };

export async function saveFile(filename: string, data: Blob) {
  const host = (window as unknown as { claude?: Host }).claude;
  if (host) {
    const downloads = await host.use('downloads');
    if (!downloads) throw new Error(tr('Downloads are not available in this view.', 'Le téléchargement n’est pas disponible dans cette vue.'));
    await downloads.save({ filename, data });
    return;
  }
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
