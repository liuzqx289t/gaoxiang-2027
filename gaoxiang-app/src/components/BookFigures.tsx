import { useRef, useState } from 'react';
import { bookFigures, type BookFigure } from '../data/bookFigures';

export function BookFigures({ location, afterBullet }: { location: string; afterBullet?: number }) {
  const items = bookFigures.filter(([ref, , , , slot]) => ref === location && slot === afterBullet);
  if (!items.length) return null;
  const figures = items.map((item) => <Illustration key={item[3][0][1]} item={item} />);
  const compact = items.length > 1 && items.every(([, , , parts]) => parts.length === 1 && parts[0][2] <= 650);
  return compact ? <div className="grid sm:grid-cols-2 gap-x-4">{figures}</div> : <>{figures}</>;
}

function Illustration({ item }: { item: BookFigure }) {
  const [, id, title, parts] = item;
  const [zoom, setZoom] = useState(false);
  const [opened, setOpened] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const label = id + '　' + title;
  const first = parts[0][0];
  const range = parts.length === 1 ? first : first + '–' + parts[parts.length - 1][0];
  const images = (full: boolean) =>
    parts.map(([page, file, width, height], i) => (
      <span className="block" key={file}>
        {i > 0 && (
          <span className="block py-1 text-center text-xs text-slate-500 dark:text-slate-400">续表 · 第 {page} 页</span>
        )}
        <img
          src={'./textbook/' + file}
          alt={label + ' 第' + page + '页'}
          width={width}
          height={height}
          loading={full ? 'eager' : 'lazy'}
          className={full && zoom ? 'max-w-none mx-auto' : 'mx-auto max-w-full h-auto'}
        />
      </span>
    ));
  return (
    <figure data-book={id} className="min-w-0 my-4 text-sm font-normal text-slate-800 dark:text-slate-200">
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2">
        <strong>{label}</strong>
        <span className="text-xs text-slate-500 dark:text-slate-400">教材第 {range} 页</span>
      </figcaption>
      <button
        className="block w-full cursor-zoom-in rounded-lg border border-slate-200 dark:border-slate-700 p-1"
        aria-label={'放大查看 ' + label}
        onClick={() => {
          setOpened(true);
          setZoom(false);
          dialog.current?.showModal();
        }}
      >
        {images(false)}
        <span className="inline-block mt-2 text-xs text-indigo-600 dark:text-indigo-300">点击放大查看</span>
      </button>
      <dialog
        ref={dialog}
        onClose={() => setOpened(false)}
        aria-label={label}
        className="m-auto w-[96vw] max-w-6xl rounded-xl bg-white dark:bg-slate-900 text-inherit backdrop:bg-black/60"
      >
        <div className="flex items-center gap-3 p-3">
          <strong className="flex-1">{label}</strong>
          <button className="p-1 text-indigo-600 dark:text-indigo-300" onClick={() => setZoom(!zoom)}>
            {zoom ? '适应宽度' : '原始尺寸'}
          </button>
          <button className="p-1" onClick={() => dialog.current?.close()}>
            关闭
          </button>
        </div>
        <div className="max-h-[75dvh] overflow-auto" key={id + title}>
          {opened && images(true)}
        </div>
      </dialog>
    </figure>
  );
}
