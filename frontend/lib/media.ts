import { ApiError } from "./api-client";

export type ImageType = "LOGO" | "COVER" | "GALLERY";
export type BusinessImage = {
  id: string; type: ImageType; position: number; contentType: string;
  width: number; height: number; sizeBytes: number; uploadedAt: string;
  url: string; thumbnailUrl: string;
};

export function imageUrl(image: BusinessImage, thumbnail = false) {
  return "/api/backend" + (thumbnail ? image.thumbnailUrl : image.url).replace(/^\/api/, "");
}

export function validateImage(file: File): string | undefined {
  if (!file.size || file.size > 10 * 1024 * 1024) return "Escolha uma imagem entre 1 byte e 10 MB.";
  if (file.type && !["image/jpeg", "image/png", "image/webp"].includes(file.type))
    return "Escolha JPEG, PNG ou WebP.";
}

export function uploadImage(businessId: number, type: ImageType, file: File, progress: (percent: number) => void) {
  return new Promise<BusinessImage>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/backend/businesses/${businessId}/images/${type}`);
    xhr.upload.onprogress = event => { if (event.lengthComputable) progress(Math.round(event.loaded / event.total * 100)); };
    xhr.onerror = () => reject(new ApiError(0, "Envio interrompido. Tente novamente."));
    xhr.ontimeout = () => reject(new ApiError(0, "O tempo de envio expirou. Tente novamente."));
    xhr.timeout = 120000;
    xhr.onload = () => {
      let data;
      try { data = JSON.parse(xhr.responseText); } catch { /* A proxy may return plain text. */ }
      if (xhr.status === 201 && data?.id) resolve(data as BusinessImage);
      else reject(new ApiError(xhr.status, data?.error || (xhr.status === 413 ? "A imagem é demasiado grande." : "Não foi possível enviar a imagem.")));
    };
    const form = new FormData();
    form.append("file", file);
    xhr.send(form);
  });
}
