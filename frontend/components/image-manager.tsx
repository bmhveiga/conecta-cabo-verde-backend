"use client";

import { useEffect, useRef, useState } from "react";
import { api, errorMessage } from "@/lib/api-client";
import { imageUrl, uploadImage, validateImage, type BusinessImage, type ImageType } from "@/lib/media";

function Preview({ file }: { file: File }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return src ? <img className="media-preview" src={src} alt={file.name} /> : null;
}

function UploadZone({ label, type, disabled, onFiles }: {
  label: string; type: ImageType; disabled: boolean; onFiles: (type: ImageType, files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  return <div className={`upload-zone ${dragging ? "upload-zone-active" : ""}`}
      onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); if (!disabled) onFiles(type, Array.from(e.dataTransfer.files)); }}>
    <button className="secondary-button" type="button" disabled={disabled} onClick={() => input.current?.click()}>{label}</button>
    <span className="muted">ou arraste {type === "GALLERY" ? "fotografias" : "uma imagem"} para aqui</span>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={type === "GALLERY"}
      hidden disabled={disabled} aria-label={label} onChange={e => {
        onFiles(type, Array.from(e.target.files ?? []));
        e.target.value = "";
      }} />
  </div>;
}

export function ImageManager({ businessId, initialImages = [], onChanged, onBusy, reviewWarning }: {
  reviewWarning?: string; businessId: number; initialImages?: BusinessImage[]; onChanged: () => void; onBusy?: (busy: boolean) => void;
}) {
  const [images, setImages] = useState(initialImages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState<File>();
  const [percent, setPercent] = useState(0);
  const path = `/api/backend/businesses/${businessId}/images`;
  const gallery = images.filter(i => i.type === "GALLERY").sort((a, b) => a.position - b.position);
  const lock = useRef(false);
  function begin() {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true); onBusy?.(true); setError(""); setNotice("");
    return true;
  }
  function end() { lock.current = false; setBusy(false); onBusy?.(false); }
  useEffect(() => {
    let active = true;
    api<BusinessImage[]>(path).then(data => { if (active && !lock.current) setImages(data); })
      .catch(err => { if (active) setError(errorMessage(err)); });
    return () => { active = false; };
  }, [path]);
  async function reload() { setImages(await api<BusinessImage[]>(path)); onChanged(); }

  async function upload(type: ImageType, files: File[]) {
    if (!files.length || lock.current) return;
    if (type !== "GALLERY" && files.length !== 1) { setError("Escolha uma imagem."); return; }
    if (type === "GALLERY" && gallery.length + files.length > 15) {
      setError(`Escolha no máximo mais ${15 - gallery.length} fotografias.`); return;
    }
    for (const file of files) {
      const issue = validateImage(file);
      if (issue) { setError(`${file.name}: ${issue}`); return; }
    }
    if (reviewWarning && !window.confirm(reviewWarning + "\n\nGuardar as fotografias?")) return;
    if (!begin()) return;
    let uploaded = 0;
    try {
      for (const file of files) {
        setPending(file); setPercent(0);
        const image = await uploadImage(businessId, type, file, setPercent);
        setImages(prev => [...prev.filter(i => type === "GALLERY" || i.type !== type), image]);
        uploaded++;
      }
      setNotice(`${uploaded} ${uploaded === 1 ? "imagem guardada" : "imagens guardadas"}.`);
    } catch (err) { setError(`${uploaded ? uploaded + " guardadas. " : ""}${errorMessage(err)}`); }
    finally { setPending(undefined); try { await reload(); } catch (err) { setError(errorMessage(err)); } end(); }
  }

  async function remove(image: BusinessImage) {
    if (!window.confirm((reviewWarning ? reviewWarning + "\n\n" : "") + "Remover esta imagem?") || !begin()) return;
    try { await api(path + "/" + image.id, "DELETE"); setImages(prev => prev.filter(i => i.id !== image.id)); await reload(); setNotice("Imagem removida."); }
    catch (err) { setError(errorMessage(err)); } finally { end(); }
  }

  async function move(index: number, offset: number) {
    const ids = gallery.map(i => i.id);
    if (index + offset < 0 || index + offset >= ids.length || !begin()) return;
    [ids[index], ids[index + offset]] = [ids[index + offset], ids[index]];
    try { setImages(await api<BusinessImage[]>(path + "/order", "PUT", { ids })); onChanged(); }
    catch (err) { setError(errorMessage(err)); } finally { end(); }
  }

  return <section className="image-manager">
    <h2>Imagens do negócio</h2>
    <p className="muted">JPEG, PNG ou WebP, até 10 MB por imagem. As imagens são otimizadas automaticamente.</p>
    {reviewWarning && <p className="review-note">Adicionar, substituir ou remover fotografias envia o negócio de novo para aprovação. Mudar a ordem não.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-notice" role="status">{notice}</p>}
    <div className="image-manager-featured">
      {(["LOGO", "COVER"] as const).map(type => {
        const image = images.find(i => i.type === type);
        const title = type === "LOGO" ? "Logótipo do negócio" : "Imagem de capa";
        return <div className="image-slot" key={type}>
          <h3>{title}</h3>
          {image ? <><img className={`media-slot media-slot-${type.toLowerCase()}`} src={imageUrl(image, true)} alt={title} />
            <button className="danger-button" disabled={busy} onClick={() => remove(image)}>Remover</button></> : <div className="media-placeholder media-slot">Ainda sem {title.toLowerCase()}</div>}
          <UploadZone label={image ? "Substituir imagem" : "Escolher imagem"} type={type} disabled={busy} onFiles={upload} />
        </div>;
      })}
    </div>
    <h3>Galeria de fotografias ({gallery.length}/15)</h3>
    <div className="manager-gallery">
      {gallery.map((image, index) => <div className="image-slot" key={image.id}>
        <img className="media-slot" src={imageUrl(image, true)} alt={`Fotografia da galeria ${index + 1}`} />
        <div className="inline-actions">
          <button className="secondary-button" disabled={busy || index === 0} onClick={() => move(index, -1)} aria-label={`Mover fotografia ${index + 1} para trás`}>←</button>
          <button className="secondary-button" disabled={busy || index === gallery.length - 1} onClick={() => move(index, 1)} aria-label={`Mover fotografia ${index + 1} para a frente`}>→</button>
          <button className="danger-button" disabled={busy} onClick={() => remove(image)}>Remover</button>
        </div>
      </div>)}
    </div>
    <UploadZone label="Adicionar fotografias" type="GALLERY" disabled={busy || gallery.length >= 15} onFiles={upload} />
    {pending && <div className="upload-progress" role="status"><Preview file={pending} />
      <div><strong>{pending.name}</strong><progress value={percent} max={100} aria-label="Progresso do envio" />
        <span>{percent === 100 ? "A processar a imagem…" : `${percent}% enviado`}</span></div>
    </div>}
  </section>;
}
