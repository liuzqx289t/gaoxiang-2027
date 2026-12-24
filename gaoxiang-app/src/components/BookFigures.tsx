import { useRef, useState } from 'react';
import { bookFigures } from '../data/bookFigures';

export function BookFigures({ scope }: { scope: string }) {
  const chapter = !scope.includes('.');
  const items = bookFigures.filter(([ref]) => chapter ? ref.startsWith(scope + '.') : ref === scope);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  if (!items.length) return null;

  const [, id, title, parts] = items[index];
  const label = id + '　' + title;
  const images = (full: boolean) => parts.map(([page, file, width, height], i) => (
    <span className="block" key={file}>
      <span className="block py-1.5 text-center text-xs text-slate-500 dark:text-slate-400">
        {i > 0 && '续表 · '}教材第 {page} 页
      </span>
      <img src={'./textbook/' + file} alt={label + ' 第' + page + '页'}
        width={width} height={height} loading={full ? 'eager' : 'lazy'}
        className={full && zoom ? 'max-w-none mx-auto' : 'mx-auto max-w-full h-auto'} />
    </span>
  ));
  return (
    <figure className="min-w-0 space-y-2 border-y border-slate-200 dark:border-slate-700 py-4 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">{chapter ? '本章教材图表' : '本节教材图表'}</h3>
        {items.length > 1 && <div className="flex items-center gap-3">
          <button className="p-1 disabled:opacity-35" disabled={!index} onClick={() => setIndex(index-1)}>上一项</button>
          <span className="tabular-nums">{index+1} / {items.length}</span>
          <button className="p-1 disabled:opacity-35" disabled={index === items.length-1} onClick={() => setIndex(index+1)}>下一项</button>
        </div>}
      </div>
      {items.length > 1 ? (
        <select aria-label="选择教材图表" value={index} onChange={e => setIndex(Number(e.target.value))}
          className="w-full min-w-0 truncate rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
          {items.map(([, code, name, pages], i) =>
            <option key={pages[0][1]} value={i}>{code}　{name} · P{pages[0][0]}</option>)}
        </select>
      ) : <figcaption>{label}</figcaption>}
      <button className="block w-full cursor-zoom-in" aria-label={'放大查看 ' + label}
        onClick={() => { setZoom(false); dialog.current?.showModal(); }}>
        {images(false)}
        <span className="inline-block mt-2 text-xs text-indigo-600 dark:text-indigo-300">点击放大查看</span>
      </button>
      <dialog ref={dialog} aria-label={label}
        className="m-auto w-[96vw] max-w-6xl rounded-xl bg-white dark:bg-slate-900 text-inherit backdrop:bg-black/60">
        <div className="flex items-center gap-3 p-3">
          <strong className="flex-1">{label}</strong>
          <button className="p-1 text-indigo-600 dark:text-indigo-300" onClick={() => setZoom(!zoom)}>
            {zoom ? '适应宽度' : '原始尺寸'}
          </button>
          <button className="p-1" onClick={() => dialog.current?.close()}>关闭</button>
        </div>
        <div className="max-h-[75dvh] overflow-auto" key={id+title}>{images(true)}</div>
      </dialog>
    </figure>
  );
}
