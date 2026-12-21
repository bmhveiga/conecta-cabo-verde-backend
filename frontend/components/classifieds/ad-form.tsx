"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge, Button, Card, Field, Input, MediaImage, Select, State, Textarea } from "../ui/primitives";
import { categoryTypes, categoryPrices, categoryName, classifiedCategories, conditions, displayPrice, draftFields, hasAmount, locationName, needsCondition, newDraft, priceLabels, validateDraft, type AdDraft, type AdType, type PriceMode } from "@/lib/classifieds";
import type { Island } from "@/lib/catalog";
export function AdForm({islands,offline}:{islands:Island[];offline:boolean}){
  const [d,setD]=useState<AdDraft>(newDraft),[errors,setErrors]=useState<Record<string,string>>({}),[step,setStep]=useState(0),[photos,setPhotos]=useState<string[]>([]),[photoError,setPhotoError]=useState("");
  const urls=useRef<string[]>([]);
  useEffect(()=>()=>urls.current.forEach(URL.revokeObjectURL),[]);
  const update=<K extends keyof AdDraft>(key:K,value:AdDraft[K])=>{setD(old=>({...old,[key]:value}));setErrors(old=>({...old,[key]:""}));};
  const category=classifiedCategories.find(c=>c.id===d.categoryId)!;
  const island=islands.find(i=>i.id===d.islandId);
  function setCategory(id:string){const type=categoryTypes[id][0];setD(old=>({...old,categoryId:id,subcategory:"",type,priceMode:categoryPrices(id,type)[0],amount:"",condition:"",attributes:{}}));setErrors({});}
  function setType(type:AdType){setD(old=>({...old,type,priceMode:categoryPrices(old.categoryId,type)[0],amount:""}));}
  function addPhotos(files:FileList|null){if(!files)return;setPhotoError("");const list=Array.from(files);if(list.length+photos.length>6){setPhotoError("Pode adicionar até seis fotografias.");return;}if(list.some(f=>!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>5*1024*1024)){setPhotoError("Utilize JPG, PNG ou WebP, até 5 MB por fotografia.");return;}const next=list.map(f=>URL.createObjectURL(f));urls.current.push(...next);setPhotos(old=>[...old,...next]);}
  function removePhoto(src:string){URL.revokeObjectURL(src);urls.current=urls.current.filter(s=>s!==src);setPhotos(old=>old.filter(s=>s!==src));}
  function next(e:FormEvent){e.preventDefault();const all=validateDraft(d,islands);const keys=step===0?["subcategory","type","title","description","condition",...draftFields(d).map(f=>f.name)]:["municipalityId","amount","priceMode","contact"];const current=Object.fromEntries(Object.entries(all).filter(([k])=>keys.includes(k)));setErrors(current);if(Object.keys(current).length)return;setStep(step+1);window.scrollTo({top:0,behavior:"instant"});}
  const choose=(label:string,key:"subcategory"|"condition"|"contact",values:readonly string[])=><Field label={label} error={errors[key]}><Select aria-label={label} value={d[key]} onChange={e=>update(key,e.target.value)} aria-invalid={!!errors[key]}><option value="">Selecionar</option>{values.map(v=><option key={v}>{v}</option>)}</Select></Field>;
  return <div className="home-width classified-form-page"><Link className="back-link" href="/mercado">← Voltar ao Mercado</Link><h1>Publicar anúncio</h1><div className="classified-notice"><strong>Prévia do formulário</strong><span>As informações e fotografias ficam apenas nesta página. Não são enviadas nem guardadas.</span></div>{offline&&<State kind="error">Catálogo indisponível; localidades de exemplo disponíveis.</State>}
    <ol className="classified-steps">{["Informações","Localização e contacto","Pré-visualização"].map((s,i)=><li key={s} aria-current={step===i?"step":undefined} className={i===step?"active":""}>{i+1}. {s}</li>)}</ol>
    {step<2?<Card className="classified-form-card"><form onSubmit={next} noValidate>
      {step===0?<><h2>O que pretende anunciar?</h2><div className="classified-form-grid">
        <Field label="Categoria"><Select aria-label="Categoria" value={d.categoryId} onChange={e=>setCategory(e.target.value)}>{classifiedCategories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
        {choose("Subcategoria","subcategory",category.subcategories)}
        <Field label="Tipo de anúncio" error={errors.type}><Select aria-label="Tipo de anúncio" value={d.type} onChange={e=>setType(e.target.value as AdType)}>{categoryTypes[d.categoryId].map(t=><option key={t}>{t}</option>)}</Select></Field>
        {needsCondition(d)&&choose("Estado do artigo","condition",conditions)}
        <Field label="Título" className="classified-span" error={errors.title}><Input aria-label="Título" value={d.title} onChange={e=>update("title",e.target.value)} maxLength={100} aria-invalid={!!errors.title}/></Field>
        <Field label="Descrição" className="classified-span" error={errors.description}><Textarea aria-label="Descrição" rows={5} value={d.description} onChange={e=>update("description",e.target.value)} maxLength={2000} aria-invalid={!!errors.description}/></Field>
        {draftFields(d).map(f=><Field key={f.name} label={f.label} error={errors[f.name]}><Input aria-label={f.label} type={f.type??"text"} min={f.min} value={d.attributes[f.name]??""} onChange={e=>update("attributes",{...d.attributes,[f.name]:e.target.value})} aria-invalid={!!errors[f.name]}/></Field>)}
      </div></>:<><h2>Onde e em que condições?</h2><div className="classified-form-grid">
        <Field label="Ilha"><Select aria-label="Ilha" value={d.islandId} onChange={e=>{setD(old=>({...old,islandId:e.target.value,municipalityId:""}));}}><option value="">Selecionar</option>{islands.filter(i=>i.inhabited).map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</Select></Field>
        <Field label="Município" error={errors.municipalityId}><Select aria-label="Município" disabled={!island} value={d.municipalityId} onChange={e=>update("municipalityId",e.target.value)}><option value="">Selecionar</option>{island?.municipalities.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</Select></Field>
        <Field label="Modalidade de preço" error={errors.priceMode}><Select aria-label="Modalidade de preço" value={d.priceMode} onChange={e=>update("priceMode",e.target.value as PriceMode)}>{categoryPrices(d.categoryId,d.type).map(m=><option key={m} value={m}>{priceLabels[m]}</option>)}</Select></Field>
        {hasAmount(d.priceMode)&&<Field label="Valor (CVE)" error={errors.amount}><Input aria-label="Valor (CVE)" type="number" min="1" step="1" value={d.amount} onChange={e=>update("amount",e.target.value)} aria-invalid={!!errors.amount}/></Field>}
        {choose("Preferência de contacto","contact",["Mensagem na plataforma","Telefone","WhatsApp"])}
        <Field label="Fotografias (opcional)" className="classified-span" error={photoError} hint="Até 6 imagens JPG, PNG ou WebP; 5 MB por imagem."><Input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>{addPhotos(e.target.files);e.target.value="";}}/></Field>
        {photos.length>0&&<div className="classified-span classified-thumbnails">{photos.map((src,i)=><div key={src}><MediaImage src={src} alt={`Fotografia ${i+1}`}/><Button variant="text" onClick={()=>removePhoto(src)}>Remover</Button></div>)}</div>}
      </div></>}
      {Object.values(errors).some(Boolean)&&<State kind="error">Reveja os campos assinalados.</State>}
      <div className="classified-actions">{step>0&&<Button variant="secondary" onClick={()=>setStep(step-1)}>Anterior</Button>}<Button type="submit">{step===0?"Continuar":"Pré-visualizar anúncio"}</Button></div>
    </form></Card>:<Card className="classified-form-card"><Badge tone="warning">Não publicado</Badge><h2>{d.title}</h2><strong className="classified-price">{displayPrice({priceMode:d.priceMode,amount:hasAmount(d.priceMode)?Number(d.amount):null})}</strong><p>{categoryName(d.categoryId)} · {d.subcategory} · {d.type}</p><p>{locationName(d,islands)}</p><p>{d.condition}</p><p className="classified-description">{d.description}</p><dl className="classified-attributes">{draftFields(d).map(f=><div key={f.name}><dt>{f.label}</dt><dd>{d.attributes[f.name]}</dd></div>)}</dl><div className="classified-thumbnails">{photos.map((src,i)=><MediaImage key={src} src={src} alt={`Fotografia ${i+1}`}/>)}</div><p>Contacto pretendido: {d.contact}</p><State>Pré-visualização concluída. No futuro, será necessário iniciar sessão, aceitar as regras de publicação e aguardar a moderação. Nenhum anúncio foi enviado ou guardado.</State><div className="classified-actions"><Button variant="secondary" onClick={()=>setStep(1)}>Editar informações</Button><Link className="ui-button" data-variant="primary" href="/mercado">Terminar prévia</Link></div></Card>}
  </div>;
}
