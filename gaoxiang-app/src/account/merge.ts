// Three-way comparison against the last acknowledged server revision.
// Absence in a changed collection represents a deletion, including offline edits.
type Row=Record<string,any>;
export function same(a:any,b:any):boolean{
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length && keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
export function merge(base:Row,local:Row,remote:Row){
  const conflicts:string[]=[];
  function reconcile(path:string,b:any,l:any,r:any):any{
    if(same(b,l))return r;
    if(same(b,r))return l;
    if(path==='extras.gx-path'||path.startsWith('positions.'))return l;
    if(path.startsWith('answeredQuestions.') && l && r){
      const n=b?.attempts??0;
      if(l.attempts>n && r.attempts>n){
        const latest=l.correct===r.correct?l:l.correct?r:l;
        return {...latest,attempts:l.attempts+r.attempts-n};
      }
    }
    if(path.startsWith('studyMinutesLog.')&&typeof l==='number'&&typeof r==='number')
      return l+r-(b??0);
    if(path==='mockRecords'){
      const extra=(items:any[])=>items.filter(x=>!(b||[]).some((y:any)=>same(x,y)));
      return [...extra(l),...extra(r),...(b||[]).filter((x:any)=>l.some((y:any)=>same(x,y))&&r.some((y:any)=>same(x,y)))].slice(0,30);
    }
    if(path && !['answeredQuestions','studyMinutesLog'].includes(path) && same(l,r))return l;
    if(Array.isArray(l)&&Array.isArray(r)){
      const before=new Set(b||[]),left=new Set(l),right=new Set(r);
      return [...new Set([...r,...l])].filter(x=>!before.has(x)||(left.has(x)&&right.has(x)));
    }
    const map=(v:any)=>v&&typeof v==='object'&&!Array.isArray(v);
    if(map(l)&&map(r)&&!path.startsWith('essayDrafts.')&&!path.startsWith('flashcardSrs.')&&!path.startsWith('answeredQuestions.')){
      const result:Row=Object.create(null);
      for(const k of new Set([...Object.keys(l),...Object.keys(r)])){
        const value=reconcile(path?path+'.'+k:k,b?.[k],l[k],r[k]);
        if(value!==undefined)result[k]=value;
      }
      return result;
    }
    conflicts.push(path);return l;
  }
  return {value:reconcile('',base,local,remote),conflicts};
}
