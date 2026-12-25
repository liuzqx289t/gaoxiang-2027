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
  const label = id + '　' + title;
  return (
    <figure data-book={id} className="min-w-0 my-4 rounded-lg border border-slate-200 dark:border-slate-700 p-1">
      {parts.map(([, file, width, height], i) => (
        <img
          key={file}
          src={'./textbook/' + file}
          alt={i === 0 ? label : label + '（续 ' + i + '）'}
          width={width}
          height={height}
          loading="lazy"
          className="mx-auto max-w-full h-auto"
        />
      ))}
    </figure>
  );
}
