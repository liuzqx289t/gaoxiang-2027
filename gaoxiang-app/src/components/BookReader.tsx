import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { bookIndex } from '../data/bookIndex';
import { pages, exercises } from '../data/pages';

export function BookReader({ chapter, section }: {chapter:number; section:number}) {
  const start = pages[chapter + '.' + section];
  const first = pages[chapter + '.1'];
  const end = pages[(chapter+1) + '.1'] || 731;
  const next = pages[chapter + '.' + (section+1)] || end;
  const practice = pages[exercises[chapter]];
  const [file, setFile] = useState<File>();
  const [doc, setDoc] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(start);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [all, setAll] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [query, search] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => { setPage(start); setAll(false); search(''); setZoom(false); }, [start,chapter,section]);
  useEffect(() => {
    if (!file) return;
    let dead = false;
    let task: import('pdfjs-dist').PDFDocumentLoadingTask | undefined;
    async function load(input:File) {
      setBusy(true); setError(''); setDoc(undefined);
      const pdf = await import('pdfjs-dist');
      pdf.GlobalWorkerOptions.workerSrc = worker;
      const data = await input.arrayBuffer();
      if (dead) return;
      task = pdf.getDocument({data, isEvalSupported:false});
      const local = await task.promise;
      if (dead) return;
      if (local.numPages !== 750) throw Error();
      setDoc(local);
    }
    load(file).catch(() => { if (!dead) setError('请选用含封面共 750 页的第 4 版完整 PDF。'); })
      .finally(() => { if (!dead) setBusy(false); });
    return () => { dead = true; void task?.destroy(); };
  }, [file]);
  useEffect(() => {
    if (!doc) return;
    let dead = false;
    let job: import('pdfjs-dist').RenderTask | undefined;
    setError('');
    doc.getPage(page+15).then(async p => {
      if (dead || !canvas.current) return;
      const c = canvas.current;
      const viewport = p.getViewport({scale: 1550 / p.getViewport({scale:1}).width});
      c.width = viewport.width; c.height = viewport.height;
      job = p.render({ canvas:c, viewport });
      await job.promise;
      p.cleanup();
    }).catch(() => { if (!dead) setError('此页显示失败，请重新选择文件。'); });
    return () => { dead=true; job?.cancel(); };
  }, [doc,page]);
  const entries = bookIndex.filter(([p,id,name]) => p>=first && p<end &&
    (query ? (id+name+p).toLowerCase().includes(query.trim().toLowerCase()) : all || (p>=start && p<=next)));
  const btn = 'rounded-lg border border-indigo-300 px-2 py-1 disabled:opacity-40 hover:bg-indigo-100 hover:text-indigo-900';
  return <section className="my-3 rounded-xl border border-indigo-300 p-3 space-y-3 text-sm">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <strong>第 4 版 · 教材对照</strong>
      <label className="cursor-pointer rounded-lg bg-indigo-600 text-white px-3 py-2">
        {busy ? '正在打开…' : doc ? '更换 PDF' : '选择本地教材 PDF'}
        <input className="sr-only" type="file" accept=".pdf" onChange={e=>{const f=e.target.files?.[0]; if(f)setFile(f);e.target.value='';}} />
      </label>
    </div>
    <p className="text-xs leading-relaxed opacity-80">按印刷页码定位，含相邻小节共用页。{doc ? '切换课程时自动翻页。' : '选择 750 页原书后可查看原图、公式和习题。文件仅在浏览器内读取，刷新后需重选。'}</p>
    <div className="flex flex-wrap gap-2 text-xs">
      <button className={btn} onClick={()=>setPage(start)}>本节首页 · {start}</button>
      <button className={btn} onClick={()=>setPage(practice)}>本章练习 · {practice}</button>
      <button className={btn} onClick={()=>{search('');setAll(!all)}}>{all?'只看本节':'全章索引'}</button>
      <input aria-label="检索本章图表和例题" className="min-w-0 flex-1 border rounded-lg px-2 py-1 bg-transparent" placeholder="查本章图号、名称或页码" value={query} onChange={e=>search(e.target.value)} />
    </div>
    <div className="max-h-48 overflow-auto text-xs">
      {entries.map(([p,id,title])=><button key={id+p+title} className={'flex w-full items-center gap-2 text-left rounded p-2 '+(page===p?'bg-indigo-100 text-indigo-950':'hover:underline')} onClick={()=>setPage(p)}>
        <b className="shrink-0">{id}</b><span className="flex-1">{title}</span><span>第 {p} 页</span>
      </button>)}
      {!entries.length && <p>{query?'本章没有匹配项。':'此范围没有单列的图表，可查看本节首页。'}</p>}
    </div>
    {error && <p role="alert" className="text-rose-500">{error}</p>}
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <button className={btn} disabled={page<=1} onClick={()=>setPage(page-1)}>上一页</button>
      <strong>教材 {page} 页 · PDF {page+15} 页</strong>
      <button className={btn} disabled={page>=730} onClick={()=>setPage(page+1)}>下一页</button>
      {doc && <button className={btn} onClick={()=>setZoom(!zoom)}>{zoom?'适应宽度':'放大'}</button>}
    </div>
    {doc && <div key={page} className="overflow-auto max-h-[75vh]"><canvas aria-label={'教材第'+page+'页'} ref={canvas} className={zoom?'max-w-none w-[1250px]':'w-full'}/></div>}
  </section>;
}
