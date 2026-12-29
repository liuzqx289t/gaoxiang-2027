import {useLayoutEffect, useRef, useState} from 'react';
import {ArrowUp} from 'lucide-react';
import {read} from '../study';

const sizes = ['小', '标准', '大'];

export function ReadingTools({headings}: {headings: string[]}) {
  const [size, setSize] = useState(() => {
    const stored = read('gx-reading-size', '标准');
    return sizes.includes(stored) ? stored : '标准';
  });
  const bar = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const body = bar.current!.parentElement!;
    body.dataset.size = size;
    let frame = 0;
    let lastY = window.scrollY;
    let direction = 0;
    let distance = 0;
    function update() {
      frame = 0;
      const {top, height} = body.getBoundingClientRect();
      const delta = window.scrollY - lastY;
      lastY = window.scrollY;
      if (delta) {
        if (Math.sign(delta) !== direction) distance = 0;
        direction = Math.sign(delta);
        distance += Math.abs(delta);
      }
      const tools = bar.current!;
      if (top > -48 || top + height < 110 || (direction < 0 && distance >= 8)) {
        delete tools.dataset.hidden;
      } else if (direction > 0 && distance >= 48 && !tools.querySelector(":focus-visible")) {
        tools.dataset.hidden = 'true';
      }
      const visible = innerHeight - (innerWidth < 768 ? 76 : 0);
      const fraction = Math.min(1, Math.max(0, (57 - top) / Math.max(1, height - visible + 57)));
      meter.current!.style.transform = 'scaleX(' + fraction + ')';
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(body);
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [size]);

  return <div ref={bar} onFocus={e=>{delete e.currentTarget.dataset.hidden}} className="reading-bar sticky top-[57px] z-10 flex items-center gap-2 bg-white dark:bg-slate-900 py-1 border-b border-slate-200 dark:border-slate-700">
    <h2 className="mr-auto font-bold text-indigo-700 dark:text-indigo-300">正文精讲</h2>
    <select className="reading-select w-16" aria-label="本节目录" value="" onChange={e=>{
      const target = bar.current!.parentElement!.querySelectorAll<HTMLElement>('[data-paragraph]')[Number(e.target.value)];
      target?.scrollIntoView({behavior:'instant'});
    }}>
      <option value="" disabled>目录</option>
      {headings.map((h,i)=><option key={i} value={i}>{h}</option>)}
    </select>
    <select className="reading-select" aria-label="正文字号" value={size} onChange={e=>{
      const value = e.target.value;
      const anchor = Array.from(bar.current!.parentElement!.querySelectorAll<HTMLElement>('p, h3, tr'))
        .find(el=>el.getBoundingClientRect().bottom>112);
      const before = anchor?.getBoundingClientRect().top;
      bar.current!.parentElement!.dataset.size = value;
      if (anchor && before !== undefined) window.scrollBy({top:anchor.getBoundingClientRect().top-before,behavior:'instant'});
      setSize(value);
      try { localStorage.setItem('gx-reading-size',JSON.stringify(value)); } catch { /* Session only. */ }
    }}>
      {sizes.map(s=><option key={s} value={s}>{s}字</option>)}
    </select>
    <button type="button" aria-label="返回顶部" title="返回顶部" className="grid place-items-center size-9 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800" onClick={()=>window.scrollTo({top:0,behavior:'instant'})}><ArrowUp size={17}/></button>
    <div aria-hidden ref={meter} className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-500 origin-left"/>
  </div>;
}
