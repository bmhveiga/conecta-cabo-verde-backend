"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { personalSections, type PersonalProfile } from "@/lib/account";
import type { Business } from "@/lib/business";
import type { Island } from "@/lib/catalog";
import { emptyGeography, type Geography } from "@/lib/geography";
import { GeographySelector } from "./geography-selector";
import { Button, Input, Textarea, State } from "./ui/primitives";
import { SignOut } from "./sign-out";
import { endpoint,type MarketAd } from "@/lib/market";
import { MyMarket } from "./classifieds/functional-market";
import {ActivityAccount} from "./activity-account";
import {activityRoot,type Activity} from "@/lib/activities";
import { BusinessCard } from "./business-card";

export function PersonalArea({islands,initialTab,marketEnabled=false,activitiesEnabled=false}:{islands?:Island[];initialTab:string;marketEnabled?:boolean;activitiesEnabled?:boolean}) {
  const router=useRouter();
  const [hasActivities,setHasActivities]=useState(initialTab==="atividades");
  useEffect(()=>{if(activitiesEnabled)api<Activity[]>(activityRoot+"/mine").then(a=>setHasActivities(a.length>0||initialTab==="atividades")).catch(()=>{});},[activitiesEnabled,initialTab]);
  const [profile,setProfile]=useState<PersonalProfile>(),[tab,setTab]=useState(initialTab),[error,setError]=useState(""),[loading,setLoading]=useState(true),[hasAds,setHasAds]=useState(initialTab==="anuncios");
  const handleError=useCallback((err:unknown)=>{
    if(err instanceof ApiError&&err.status===401)router.replace("/login?next=%2Farea-pessoal");
    else setError(errorMessage(err));
  },[router]);
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try{setProfile(await api<PersonalProfile>("/api/backend/me"));if(marketEnabled){try{setHasAds((await api<MarketAd[]>(endpoint+"/mine")).length>0||initialTab==="anuncios");}catch{/* Keep account available even if Mercado is unavailable. */}}}catch(err){handleError(err);}finally{setLoading(false);}
  },[handleError,marketEnabled,initialTab]);
  useEffect(()=>{void load();},[load]);
  if(loading)return <div className="container personal-page"><State kind="loading">A carregar a sua área pessoal…</State></div>;
  if(!profile)return <div className="container personal-page"><State kind="error">{error||"Não foi possível carregar o perfil."}</State><Button onClick={load}>Tentar novamente</Button></div>;
  const sections=[...(activitiesEnabled&&hasActivities?[{id:"atividades",label:"As minhas atividades"}]:[]),...personalSections(profile.businessCount),...(marketEnabled&&hasAds?[{id:"anuncios",label:"Os meus anúncios"}]:[])];
  return <div className="container personal-page">
    <header className="personal-heading"><div><p className="eyebrow">ÁREA PESSOAL</p><h1>Olá, {profile.fullName.split(" ")[0]}!</h1><p className="muted">A sua conta konekta.cv.</p></div>
      <Link className="nav-list-business" href={(["ADMIN","SUPER_ADMIN","MODERATOR"].includes(profile.role??""))?"/admin":"/owner"}>{(["ADMIN","SUPER_ADMIN","MODERATOR"].includes(profile.role??""))?"Administração":profile.businessCount?"Área profissional":"Divulgar o meu negócio"}</Link>
    </header>
    <div className="personal-grid">
      <nav className="personal-nav" aria-label="Área pessoal">
        <Link href="/suporte">Suporte</Link>
        {profile.businessCount>0&&!["ADMIN","SUPER_ADMIN","MODERATOR"].includes(profile.role??"")&&<Link href="/owner?view=kria">Kria Negócio · Prévia</Link>}
        {sections.map(section=>section.id==="negocios"?<Link key={section.id} href="/owner">{section.label}</Link>:<button key={section.id} aria-current={tab===section.id?"page":undefined} onClick={()=>{setTab(section.id);setError("");}}>{section.label}</button>)}
        {(["ADMIN","SUPER_ADMIN","MODERATOR"].includes(profile.role??""))&&<Link href="/admin">Administração</Link>}
      </nav>
      <section className="personal-content">
        {error&&<State kind="error">{error}</State>}
        {tab==="perfil"&&<ProfileEditor profile={profile} islands={islands} onChange={setProfile}/>}
        {tab==="favoritos"&&<><Favorites/>{marketEnabled&&<MyMarket favorites/>}{activitiesEnabled&&<ActivityAccount favorites islands={islands}/>}</>}
        {tab==="atividades"&&activitiesEnabled&&<ActivityAccount islands={islands}/>}
        {tab==="anuncios"&&marketEnabled&&<MyMarket/>}
        {tab==="notificacoes"&&<><h2>Notificações</h2><State>As notificações estarão disponíveis numa próxima atualização.</State></>}
        {tab==="definicoes"&&<><h2>Definições</h2><p><strong>Privacidade</strong></p><p>O seu perfil pessoal, fotografia, localização e contacto são privados. Os contactos publicados nos seus negócios são geridos separadamente.</p><p><strong>E-mail da conta</strong></p><p>{profile.email}</p><SignOut/></>}
      </section>
    </div>
  </div>;
}

function ProfileEditor({profile,islands,onChange}:{profile:PersonalProfile;islands?:Island[];onChange:(profile:PersonalProfile)=>void}) {
  const [geo,setGeo]=useState<Geography>(profile.country?{context:profile.country==="CV"?"domestic":"diaspora",country:profile.country,region:profile.region??"",city:profile.city??""}:emptyGeography());
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[version,setVersion]=useState(0);
  async function save(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setNotice("");setError("");
    const data=new FormData(event.currentTarget);
    try{
      onChange(await api<PersonalProfile>("/api/backend/me","PUT",{fullName:data.get("name"),biography:data.get("bio"),phone:data.get("phone"),country:islands?geo.country:profile.country,region:islands?geo.region:profile.region,city:islands?geo.city:profile.city}));
      setNotice("Perfil atualizado.");
    }catch(err){setError(errorMessage(err));}finally{setBusy(false);}
  }
  async function photo(file?:File){
    setBusy(true);setError("");setNotice("");
    try{
      if(file){
        if(file.size>10*1024*1024)throw new ApiError(400,"Escolha uma fotografia até 10 MB.");
        const form=new FormData();form.set("file",file);
        const response=await fetch("/api/backend/me/avatar",{method:"POST",body:form});
        const data=await response.json();
        if(!response.ok)throw new ApiError(response.status,data.error??"Não foi possível enviar a fotografia.");
        onChange(data as PersonalProfile);
      }else onChange(await api<PersonalProfile>("/api/backend/me/avatar","DELETE"));
      setVersion(v=>v+1);setNotice(file?"Fotografia atualizada.":"Fotografia eliminada.");
    }catch(err){setError(errorMessage(err));}finally{setBusy(false);}
  }
  return <><h2>O meu perfil</h2><p className="muted">Estas informações são privadas. Pode alterá-las quando quiser.</p>
    <div className="personal-avatar-row">
      {profile.hasAvatar?<img className="personal-avatar" src={`/api/backend/me/avatar?v=${version}`} alt="A sua fotografia de perfil"/>:<div className="personal-avatar personal-initial" aria-hidden="true">{profile.fullName.charAt(0).toUpperCase()}</div>}
      <div><label className="ui-field">Alterar fotografia<Input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const file=e.target.files?.[0];if(file)void photo(file);e.target.value="";}}/></label>
        {profile.hasAvatar&&<Button variant="text" disabled={busy} onClick={()=>void photo()}>Eliminar fotografia</Button>}
      </div>
    </div>
    {error&&<State kind="error">{error}</State>}{notice&&<State kind="success">{notice}</State>}
    <form className="personal-form" onSubmit={save}>
      <label>Nome completo<Input name="name" defaultValue={profile.fullName} maxLength={150} required disabled={busy}/></label>
      <label>E-mail<Input value={profile.email} readOnly/></label>
      <label>Biografia (opcional)<Textarea name="bio" defaultValue={profile.biography??""} rows={3} maxLength={1000} disabled={busy}/></label>
      <label>Telefone (opcional)<Input name="phone" type="tel" defaultValue={profile.phone??""} maxLength={40} disabled={busy}/></label>
      <fieldset><legend>Localização (opcional)</legend>
        {islands?<><GeographySelector value={geo} onChange={setGeo} islands={islands} allowContext disabled={busy} clear={false}/><Button variant="text" disabled={busy} onClick={()=>setGeo(emptyGeography())}>Remover localização</Button></>:<State kind="error">Localidades indisponíveis. A localização atual será mantida.</State>}
      </fieldset>
      <Button type="submit" disabled={busy}>{busy?"A guardar…":"Guardar alterações"}</Button>
    </form></>;
}

function Favorites(){
  const [items,setItems]=useState<Business[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState<number>();
  const load=useCallback(async()=>{setLoading(true);setError("");try{setItems(await api<Business[]>("/api/backend/me/favorites"));}catch(err){setError(errorMessage(err));}finally{setLoading(false);}},[]);
  useEffect(()=>{void load();},[load]);
  async function remove(id:number){setBusy(id);setError("");try{await api(`/api/backend/me/favorites/businesses/${id}`,"DELETE");setItems(prev=>prev.filter(item=>item.id!==id));}catch(err){setError(errorMessage(err));}finally{setBusy(undefined);}}
  return <><h2>Favoritos</h2>{error&&<State kind="error">{error} <Button variant="text" onClick={load}>Tentar novamente</Button></State>}
    {loading?<State kind="loading">A carregar favoritos…</State>:items.length?<div className="personal-favorites">{items.map(b=><div key={b.id}><BusinessCard business={b} signedIn/><Button variant="secondary" disabled={busy!==undefined} onClick={()=>void remove(b.id)}>{busy===b.id?"A remover…":"Remover dos favoritos"}</Button></div>)}</div>:!error&&<State>Ainda não guardou negócios. <Link href="/negocios">Explorar negócios e serviços</Link></State>}</>;
}
