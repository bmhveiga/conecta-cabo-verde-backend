"use client";
import { useEffect,useId,useRef,useState } from "react";
import { useRouter } from "next/navigation";
import { mapLayers,type LayerId } from "@/lib/map-model";
import { MAX_QUERY,type SearchSettings,searchHref } from "@/lib/search-model";
type Suggestion={id:string;title:string;module:LayerId;example:boolean};
const historyKey="conecta.search.recent.v1";
function readRecent():string[]{try{const value=JSON.parse(localStorage.getItem(historyKey)??"[]");return Array.isArray(value)?value.filter((v):v is string=>typeof v==="string"&&v.length<=MAX_QUERY).slice(0,6):[];}catch{return [];}}
export function SearchBox({settings,onSearch,preview=false}:{settings:SearchSettings;onSearch?:(q:string)=>void;preview?:boolean}){
 const router=useRouter(),id=useId(),wrapper=useRef<HTMLDivElement>(null);
 const [q,setQ]=useState(settings.q),[open,setOpen]=useState(false),[items,setItems]=useState<Suggestion[]>([]),[active,setActive]=useState(-1),[loading,setLoading]=useState(false),[failed,setFailed]=useState(false),[recent,setRecent]=useState<string[]>([]);
 useEffect(()=>{setRecent(readRecent());},[]);
 useEffect(()=>{setQ(settings.q);setOpen(false);},[settings.q]);
 useEffect(()=>{
  if(!open||q.trim().length<2){setItems([]);setLoading(false);setFailed(false);return;}
  const abort=new AbortController();setLoading(true);setItems([]);setActive(-1);setFailed(false);
  const timer=setTimeout(async()=>{try{
   if(preview){setItems([{id:"design",title:"Costura e confeção: primeiros passos",module:"escola-digital",example:true}]);return;}
   const r=await fetch("/api/search/suggestions?"+new URLSearchParams({q:q.trim()}),{signal:abort.signal});
   if(!r.ok)throw Error();const data=await r.json();if(!abort.signal.aborted){setItems(data.items??[]);setFailed(Boolean(data.unavailable)&&!data.items?.length);}
  }catch{if(!abort.signal.aborted)setFailed(true);}finally{if(!abort.signal.aborted)setLoading(false);}},280);
  return()=>{clearTimeout(timer);abort.abort();};
 },[q,open,preview]);
 function save(value:string[]){
  setRecent(value);try{localStorage.setItem(historyKey,JSON.stringify(value));}catch{}
 }
 function submit(value=q){
  const term=value.trim().slice(0,MAX_QUERY);setQ(term);setOpen(false);setActive(-1);
  if(term&&!preview)save([term,...readRecent().filter(v=>v!==term)].slice(0,6));
  if(onSearch)onSearch(term);else if(!preview)router.push(searchHref({...settings,q:term,page:1,category:""}));
 }
 const showRecent=q.trim().length<2&&recent.length>0;
 const options=showRecent?recent.map((title,i)=>({id:"recent-"+i,title,module:undefined,example:false})):items;
 return <div ref={wrapper} className="global-search-box" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setOpen(false);setActive(-1);}}}>
  <form className="global-search-form" role="search" onSubmit={e=>{e.preventDefault();submit(active>=0&&options[active]?options[active].title:q);}}>
   <input role="combobox" aria-label="Pesquisar em todo o konekta.cv" aria-autocomplete="list" aria-expanded={open} aria-controls={open?id:undefined} aria-activedescendant={open&&active>=0?id+"-"+active:undefined} autoComplete="off" maxLength={MAX_QUERY} type="search" value={q} placeholder="O que procura? Ex.: costura, emprego, capoeira" onFocus={()=>setOpen(true)}
    onChange={e=>{setQ(e.target.value);setOpen(true);setActive(-1);}}
    onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);setActive(-1);}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();setOpen(true);setActive(i=>options.length?(i<0?(e.key==="ArrowDown"?0:options.length-1):(i+(e.key==="ArrowDown"?1:options.length-1)+options.length)%options.length):-1);}}}/>
   <button type="submit" className="primary-button">Pesquisar</button>
  </form>
  {open&&<div className="search-suggestions">
   {loading?<p role="status">A pesquisar sugestões…</p>:failed?<p role="status">Sugestões indisponíveis. Pode pesquisar na mesma.</p>:null}
   {showRecent&&<div className="search-recent-header"><strong>Pesquisas recentes</strong><button type="button" onClick={()=>save([])}>Limpar histórico</button></div>}
   <ul role="listbox" id={id} aria-label="Sugestões de pesquisa">{options.map((item,i)=><li role="option" id={id+"-"+i} key={item.id} aria-selected={active===i} onMouseDown={e=>e.preventDefault()} onClick={()=>submit(item.title)} className={active===i?"active":""}>
    <span>{item.title}{item.module&&<small>{mapLayers.find(l=>l.id===item.module)?.label}{item.example?" · Exemplo":""}</small>}</span>
   </li>)}</ul>
   {showRecent&&<div className="search-history-actions">{recent.map(v=><button type="button" key={v} aria-label={"Remover pesquisa "+v} onClick={()=>save(recent.filter(x=>x!==v))}>× {v}</button>)}</div>}
   {!loading&&!failed&&!options.length&&<p>{q.trim().length<2?"Escreva pelo menos dois caracteres.":"Não há sugestões. Prima Pesquisar para ver resultados."}</p>}
  </div>}
 </div>;
}
