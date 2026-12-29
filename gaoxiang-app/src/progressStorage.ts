import {account,store as localStorage} from './account/store';
import type { StudyProgressState } from './types';
import { validate } from './study';

export const STORAGE_KEY = 'gaoxiang_2027_progress_v1';
const mirror = STORAGE_KEY + '_mirror';
type Startup =
  | { kind: 'ready'; initial: StudyProgressState }
  | { kind: 'blocked' }
  | { kind: 'recover'; raw: string | null; copy: string | null; candidate: StudyProgressState | null };

// Some existing snapshots use the self-rating label "known" on flashcards.
// Translate only that field. Never rewrite gx-mastery (point self-ratings).
export function migrateCards(p: any) {
  const cards = p?.flashcardMastery;
  if (!cards || typeof cards !== 'object' || Array.isArray(cards)) return p;
  for (const id of Object.keys(cards)) {
    if (cards[id] === 'known') cards[id] = 'mastered';
  }
  return p;
}

function decode(raw: string | null, defaults: StudyProgressState) {
  if (raw === null) return null;
  try {
    const p = migrateCards(JSON.parse(raw));
    // Older records may lack fields added with lesson tracking and spaced review.
    if (!p || typeof p !== 'object' || Array.isArray(p) || 'version' in p ||
        !Array.isArray(p.completedTaskIds) || !p.answeredQuestions) return null;
    const record = {...defaults, ...p};
    return validate(record) ? record as StudyProgressState : null;
  } catch { return null; }
}

export function startup(defaults: StudyProgressState): Startup {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const initial = decode(raw, defaults);
    if (initial) return {kind:'ready', initial};
    const copy = localStorage.getItem(mirror);
    if (raw === null && copy === null) {
      // Never turn a missing local database into a deletion against a known NAS revision.
      if(account && localStorage.getItem('nas-state'))localStorage.removeItem('nas-state');
      return {kind:'ready', initial:defaults};
    }
    return {kind:'recover', raw, copy, candidate:decode(copy, defaults)};
  } catch { return {kind:'blocked'}; }
}

// Recovery is explicit. Never overwrite a concurrent repair or discard unreadable data.
export function recover(state: Extract<Startup,{kind:'recover'}>, defaults: StudyProgressState) {
  if (localStorage.getItem(STORAGE_KEY) !== state.raw || localStorage.getItem(mirror) !== state.copy)
    throw Error('数据已变化，请刷新页面。');
  if (state.raw !== null || !state.candidate) {
    localStorage.setItem(STORAGE_KEY+'_damaged_'+Date.now(), JSON.stringify({
      raw:state.raw, copy:state.candidate ? undefined : state.copy
    }));
  }
  if(account&&!state.candidate) localStorage.removeItem('nas-state');
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.candidate ?? defaults));
}

export function persist(progress: StudyProgressState) {
  if (!validate(progress)) return 'invalid';
  const raw = JSON.stringify(progress);
  try { localStorage.setItem(STORAGE_KEY, raw); }
  catch { return 'failed'; }
  // Independent of the manual pre-import snapshot. Only mirror committed writes.
  try { localStorage.setItem(mirror, raw); }
  catch { return 'partial'; }
  return 'saved';
}
