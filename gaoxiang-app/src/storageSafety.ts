import {account,store as localStorage} from './account/store';
import { keys, validExtra } from './study';
import { STORAGE_KEY } from './progressStorage';

export const journal = STORAGE_KEY + '_importing';
const fields = [STORAGE_KEY, STORAGE_KEY+'_mirror', STORAGE_KEY+'_previous', ...keys, ...(account?['nas-state','nas-positions']:[])];
export const watched = [...fields, journal, 'gx-daily-budget'];

// The marker stays until every write succeeds. Replay is safe after another interruption.
export function rollbackImport() {
  const raw = localStorage.getItem(journal);
  if (raw === null) return false;
  const old: unknown = JSON.parse(raw);
  if (!Array.isArray(old) || old.length !== fields.length ||
      old.some(v => v !== null && typeof v !== 'string')) throw Error('无效恢复记录');
  const changes = fields.map((key,i)=>({key, value:old[i] as string|null, current:localStorage.getItem(key)}))
    .filter(c=>c.value!==c.current);
  // Release space taken by larger imported values before restoring smaller records.
  for (const {key,value,current} of changes) {
    if (current !== null && (value === null || current.length > value.length)) localStorage.removeItem(key);
  }
  for (const {key,value} of changes) if (value !== null) localStorage.setItem(key,value);
  localStorage.removeItem(journal);
  return true;
}

export function commitImport(write:()=>void) {
  if (localStorage.getItem(journal)!==null) throw Error('尚有未完成的恢复');
  localStorage.setItem(journal, JSON.stringify(fields.map(key=>localStorage.getItem(key))));
  try {
    write();
    localStorage.removeItem(journal);
  } catch (error) {
    try { rollbackImport(); }
    catch { window.dispatchEvent(new Event('gx-recovery-required')); }
    throw error;
  }
}

const names: Record<string,string> = {
  'gx-bookmarks':'章节收藏','gx-path':'阅读位置','gx-project':'项目素材','gx-cases':'案例记录',
  'gx-checks':'清单','gx-mastery':'考点自评','gx-daily-budget':'每日目标'
};

export function damagedFields() {
  return [...keys,'gx-daily-budget'].flatMap(key=>{
    const raw=localStorage.getItem(key);
    if(raw===null) return [];
    try {
      const v=JSON.parse(raw);
      if (v!==null && (key==='gx-daily-budget' ? [30,60,90,120,150,180].includes(v) : validExtra(key,v))) return [];
    } catch { /* preserve malformed JSON verbatim */ }
    return [{key,raw,name:names[key]}];
  });
}

export function isolate(bad:ReturnType<typeof damagedFields>) {
  if (bad.some(({key,raw})=>localStorage.getItem(key)!==raw)) throw Error('记录已变更');
  localStorage.setItem(STORAGE_KEY+'_damaged_extras_'+Date.now(), JSON.stringify(bad));
  for (const {key} of bad) localStorage.removeItem(key);
}
