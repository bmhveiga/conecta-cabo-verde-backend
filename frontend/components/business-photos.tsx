"use client";

import { useEffect, useRef, useState } from "react";
import { imageUrl, type BusinessImage } from "@/lib/media";

export function BusinessPhotos({ name, images, variant }: { name: string; images: BusinessImage[]; variant: "cover" | "gallery" | "logo" }) {
  const gallery = images.filter(i => i.type === "GALLERY").sort((a, b) => a.position - b.position);
  const cover = images.find(i => i.type === "COVER") ?? gallery[0];
  const logo = images.find(i => i.type === "LOGO");
  const items = variant === "cover" ? (cover ? [cover] : []) : variant === "logo" ? (logo ? [logo] : []) : gallery;
  const [selected, setSelected] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (selected !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);
  function open(index: number) {
    opener.current = document.activeElement as HTMLElement;
    setSelected(index);
  }
  function close() { dialog.current?.close(); }
  function move(direction: number) {
    setSelected(i => i === null ? null : (i + direction + items.length) % items.length);
  }
  const initials = name.trim().split(/\s+/).slice(0,2).map(w => Array.from(w)[0]).join("").toUpperCase();
  return <>
    {variant === "cover" && (cover ? <button className="profile-cover profile-cover-photo media-open" onClick={() => open(0)} aria-label="Ampliar imagem de capa">
      <img src={imageUrl(cover)} alt={`Capa de ${name}`} fetchPriority="high" />
      <span className="profile-cover-action">Ver imagem ↗</span>
    </button> : <div className="profile-cover profile-cover-fallback" aria-hidden="true"><span>{initials}</span></div>)}
    {variant === "logo" && (logo ? <button className="profile-emblem media-open" onClick={() => open(0)} aria-label="Ampliar logótipo">
      <img src={imageUrl(logo, true)} alt={`Logótipo de ${name}`} />
    </button> : <div className="profile-emblem profile-initials" aria-hidden="true">{initials}</div>)}
    {variant === "gallery" && items.length > 0 && <div className="profile-gallery-grid">
      {items.map((image, i) => <button key={image.id} className="media-open profile-gallery-photo" onClick={() => open(i)} aria-label={`Ampliar fotografia ${i+1}`}>
        <img src={imageUrl(image, true)} alt={`${name} — fotografia ${i+1}`} loading="lazy" />
      </button>)}
    </div>}
    {items.length > 0 && <dialog ref={dialog} className="photo-dialog profile-lightbox" aria-label={`Fotografias de ${name}`}
      onClose={() => { setSelected(null); opener.current?.focus(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}
      onKeyDown={event => { if (items.length > 1 && ["ArrowLeft","ArrowRight"].includes(event.key)) { event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1); } }}>
      <div className="profile-lightbox-header"><span>{selected !== null ? selected+1 : 1} / {items.length}</span><button className="secondary-button" onClick={close} autoFocus>Fechar</button></div>
      {selected !== null && <img src={imageUrl(items[selected])} alt={`${name} ${variant === "gallery" ? `fotografia ${selected+1}` : variant === "cover" ? "capa" : "logótipo"}`} />}
      {items.length > 1 && <div className="profile-lightbox-nav"><button className="secondary-button" onClick={() => move(-1)}>← Anterior</button><button className="secondary-button" onClick={() => move(1)}>Seguinte →</button></div>}
    </dialog>}
  </>;
}
