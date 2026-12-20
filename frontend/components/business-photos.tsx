"use client";

import { useEffect, useRef, useState } from "react";
import { imageUrl, type BusinessImage } from "@/lib/media";

export function BusinessPhotos({ name, images }: { name: string; images: BusinessImage[] }) {
  const [selected, setSelected] = useState<BusinessImage>();
  const dialog = useRef<HTMLDialogElement>(null);
  const cover = images.find(i => i.type === "COVER");
  const logo = images.find(i => i.type === "LOGO");
  const gallery = images.filter(i => i.type === "GALLERY").sort((a, b) => a.position - b.position);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);
  return <div className="business-photos">
    {cover ? <button className="business-cover media-open" onClick={() => setSelected(cover)} aria-label="Enlarge cover image">
      <img src={imageUrl(cover)} alt={`${name} cover`} />
    </button> : <div className="business-cover media-placeholder" aria-label="No cover image"><strong>{name.slice(0, 1).toUpperCase()}</strong></div>}
    {logo && <button className="profile-logo media-open" onClick={() => setSelected(logo)} aria-label="Enlarge logo">
      <img src={imageUrl(logo, true)} alt={`${name} logo`} />
    </button>}
    {gallery.length > 0 && <section className="public-gallery"><h2>Photos</h2><div className="photo-grid">
      {gallery.map((image, index) => <button key={image.id} className="media-open" onClick={() => setSelected(image)} aria-label={`Enlarge photo ${index + 1}`}>
        <img src={imageUrl(image, true)} alt={`${name} photo ${index + 1}`} loading="lazy" />
      </button>)}
    </div></section>}
    <dialog ref={dialog} className="photo-dialog" onClose={() => setSelected(undefined)} onClick={event => {
      if (event.target === event.currentTarget) dialog.current?.close();
    }}>
      <div className="photo-dialog-inner">
        <button className="secondary-button" onClick={() => dialog.current?.close()}>Close</button>
        {selected && <img src={imageUrl(selected)} alt={`${name} ${selected.type.toLowerCase()}`} />}
      </div>
    </dialog>
  </div>;
}
