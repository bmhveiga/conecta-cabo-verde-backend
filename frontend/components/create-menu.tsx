"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { creationActions } from "@/lib/account";
import type { Role } from "@/lib/api-client";
import type { PreviewModule } from "@/lib/modules";

export function CreateMenu({ modules, role,marketFunctional=false,businessEnabled=true }: {modules: PreviewModule[]; role: Role | null;marketFunctional?:boolean;businessEnabled?:boolean}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => { if (ref.current) ref.current.open=false; }, [path]);
  useEffect(() => {
    function close(event: PointerEvent) { if (!ref.current?.contains(event.target as Node) && ref.current) ref.current.open=false; }
    document.addEventListener("pointerdown",close);
    return () => document.removeEventListener("pointerdown",close);
  }, []);
  return <details className="create-menu" ref={ref} onKeyDown={event=>{
    if(event.key==="Escape" && ref.current?.open){ref.current.open=false;ref.current.querySelector("summary")?.focus();}
  }}>
    <summary className="nav-list-business">＋ Criar</summary>
    <div className="create-menu-panel">
      <strong>O que pretende criar?</strong>
      {creationActions(modules, role).filter(a=>businessEnabled||a.label!=="Registar negócio").map(action=><Link key={action.href} href={action.href} onClick={()=>{if(ref.current)ref.current.open=false;}}>
        <span>{action.label}</span>{action.preview && !(marketFunctional&&action.href==="/mercado/publicar") && <small>Prévia</small>}
      </Link>)}
    </div>
  </details>;
}
