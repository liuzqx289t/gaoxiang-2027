import {store as localStorage} from '../account/store';
import { useLayoutEffect, useRef } from 'react';
import { read } from '../study';

type Position = { point: string; fraction: number };

// Separate from learning statistics and backups. Only restore on entry, never on
// an explicit search result, task, bookmark or manual section change.
export function useReadingPosition(section: string, ready: boolean, resume: boolean) {
  const entered = useRef(false);
  useLayoutEffect(() => {
    if (!ready) return;
    const body = document.getElementById('lesson-body');
    if (!body) return;
    const key = 'gx-reading:' + section;
    const points = Array.from(body.querySelectorAll<HTMLElement>('[id], [data-paragraph]'))
      .filter(el => el.id || !el.querySelector('[id]'));
    const name = (el: HTMLElement) => el.id || el.dataset.paragraph!;
    const line = 112; // Header and sticky reading controls
    if (resume && !entered.current) {
      const saved = read<Position | null>(key, null);
      const point = saved && points.find(el => name(el) === saved.point);
      if (point && Number.isFinite(saved.fraction) && saved.fraction >= 0 && saved.fraction <= 1) {
        const rect = point.getBoundingClientRect();
        window.scrollTo({top: window.scrollY + rect.top + saved.fraction * rect.height - line, behavior: 'instant'});
      }
    }
    entered.current = true;
    let timer: number | undefined;
    const save = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      const bounds = body.getBoundingClientRect();
      if (bounds.top > line || bounds.bottom <= line) return;
      const point = points.find(el => el.getBoundingClientRect().bottom > line);
      if (!point) return;
      const {top, height} = point.getBoundingClientRect();
      const fraction = Math.max(0, (line - top) / height);
      try { localStorage.setItem(key, JSON.stringify({point: name(point), fraction})); }
      catch { /* Reading remains available without persistent storage. */ }
    }
    function schedule() {
      clearTimeout(timer);
      timer = window.setTimeout(save, 180);
    }
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('pagehide', save);
      // Ignore transient scrolling as navigation brings a control into view.
      clearTimeout(timer);
    };
  }, [section, ready, resume]);
}
