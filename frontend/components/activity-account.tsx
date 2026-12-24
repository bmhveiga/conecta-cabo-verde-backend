"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
import {api,errorMessage} from "@/lib/api-client";
import {activityRoot,status,activityPrice,type Activity} from "@/lib/activities";
import {ActivityCards} from "./activity-discovery";
import type {Island} from "@/lib/catalog";
export function ActivityAccount({favorites=false,islands=[]}:{favorites?:boolean;islands?:Island[]}){const [rows,setRows]=useState<Activity[]>([]),[error,setError]=useState(""),[loading,setLoading]=useState(true);useEffect(()=>{api<Activity[]>(activityRoot+(favorites?"/favorites":"/mine")).then(setRows).catch(e=>setError(errorMessage(e))).finally(()=>setLoading(false));},[favorites]);return <section><h2>{favorites?"Atividades guardadas":"As minhas atividades"}</h2>{!favorites&&<Link href="/atividades/publicar">+ Publicar atividade</Link>}{loading?<p>A carregar…</p>:error?<p role="alert">{error}</p>:!rows.length?<p>Sem atividades.</p>:favorites?<ActivityCards items={rows} islands={islands}/>:rows.map(a=><div className="activity-list-row" key={a.id}><div><strong>{a.data.title}</strong><p>{status[a.status]}{activityPrice(a.data)&&" · "+activityPrice(a.data)}</p></div>{!a.example&&<Link href={"/atividades/publicar?editar="+a.id}>Gerir</Link>}</div>)}</section>}
