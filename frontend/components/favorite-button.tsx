"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, errorMessage } from "@/lib/api-client";
import { authHref } from "@/lib/account";
import type { Business } from "@/lib/business";

export function FavoriteButton({businessId,signedIn}: {businessId:number;signedIn:boolean}) {
  const [saved,setSaved]=useState(false), [loading,setLoading]=useState(signedIn), [error,setError]=useState("");
  const [expired,setExpired]=useState(false);
  useEffect(()=>{
    if(!signedIn)return;
    let active=true;
    api<Business[]>("/api/backend/me/favorites").then(items=>{if(active)setSaved(items.some(item=>item.id===businessId));})
      .catch(err=>{if(active){if(err instanceof ApiError&&err.status===401)setExpired(true);else setError(errorMessage(err));}})
      .finally(()=>{if(active)setLoading(false);});
    return ()=>{active=false;};
  },[businessId,signedIn]);
  if(!signedIn||expired)return <Link className="profile-outline" href={authHref("login",`/businesses/${businessId}`)}>♡ Guardar favorito</Link>;
  async function toggle() {
    setLoading(true);setError("");
    try {await api(`/api/backend/me/favorites/businesses/${businessId}`,saved?"DELETE":"PUT");setSaved(!saved);}
    catch(err){if(err instanceof ApiError&&err.status===401)setExpired(true);else setError(errorMessage(err));}
    finally{setLoading(false);}
  }
  return <div className="favorite-control"><button className="profile-outline" disabled={loading} aria-pressed={saved} onClick={toggle}>{saved?"♥ Guardado":"♡ Guardar favorito"}</button>{error&&<small role="alert">{error}</small>}</div>;
}
