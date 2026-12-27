import type { CVDocument } from '../types/cv';

export interface RemoteMeta { id: string; updated_ms: number; deleted: boolean }
export interface Local { cvs: CVDocument[]; removed: Record<string, number> }

/** A CV nobody has typed into yet (the editor creates one on first visit). */
export const isBlank = ({ data }: CVDocument) =>
  !Object.values(data.personal).some(Boolean) && !Object.values(data.summary).some(Boolean) &&
  ![data.experience, data.education, data.technical, data.soft, data.projects, data.certifications, data.languages, data.custom].some((list) => list.length);

/**
 * Decides, CV by CV, which side is newer. `fetched` holds the full remote CVs that are needed.
 * Deletions are kept as markers, so a CV removed on one device does not come back from another.
 */
export function merge(local: Local, remote: RemoteMeta[], fetched: Map<string, CVDocument>) {
  const byId = new Map(remote.map((r) => [r.id, r]));
  const cvs: CVDocument[] = [];
  const removed: Record<string, number> = {};
  const upload: CVDocument[] = [];
  const erase: { id: string; updated_ms: number }[] = [];
  const seen = new Set<string>();

  for (const cv of local.cvs) {
    seen.add(cv.id);
    const r = byId.get(cv.id);
    if (!r) { cvs.push(cv); if (!isBlank(cv)) upload.push(cv); }
    else if (r.updated_ms > cv.updatedAt) {
      if (!r.deleted) cvs.push(fetched.get(cv.id) ?? cv);
    } else {
      cvs.push(cv);
      if (cv.updatedAt > r.updated_ms) upload.push(cv);
    }
  }
  for (const [id, at] of Object.entries(local.removed)) {
    if (seen.has(id)) continue;
    const r = byId.get(id);
    if (!r || (r.deleted && r.updated_ms >= at)) continue; // nothing left to tell the server
    seen.add(id);
    if (r.updated_ms > at) { const copy = fetched.get(id); if (copy) cvs.push(copy); else removed[id] = at; }
    else { removed[id] = at; erase.push({ id, updated_ms: at }); }
  }
  for (const r of remote) {
    const copy = fetched.get(r.id);
    if (!seen.has(r.id) && !r.deleted && copy && !(r.id in local.removed)) cvs.push(copy);
  }
  return { cvs, removed, upload, erase };
}

/** Remote CVs whose content has to be downloaded. */
export const wanted = (local: Local, remote: RemoteMeta[]) => remote.filter((r) => {
  if (r.deleted) return false;
  const mine = local.cvs.find((c) => c.id === r.id)?.updatedAt ?? local.removed[r.id];
  return mine === undefined || r.updated_ms > mine;
}).map((r) => r.id);
