import type { PreviewModuleId } from "@/lib/modules";
import { PictureRow } from "./overview";
import { Panel } from "./parts";

const areas = [
  { id: "escola-digital", name: "Escola Digital", why: "Os cursos que fizer e onde ficou.", image: "/images/previews/escola-digital/informatica.jpg" },
  { id: "experiencias", name: "Experiências", why: "As experiências que marcar.", image: "/images/previews/experiencias/fogo.jpg" },
  { id: "eventos", name: "Eventos", why: "Os eventos a que for.", image: "/images/previews/eventos/festival.jpg" },
  { id: "comunidade", name: "Comunidade", why: "As conversas em que entrar." },
] as const;
export function Participation({ previews }: { previews: PreviewModuleId[] }) {
  const rows = areas.filter(area => previews.includes(area.id));
  return <Panel title="Aqui vai encontrar aquilo em que participa">
    <p className="pa-panel-note">{rows.length ? "Estas áreas ainda estão em preparação. Já pode espreitar cada uma." : "Ainda não há áreas para participar. Avisamos aqui quando houver."}</p>
    {rows.map(area => <PictureRow key={area.id} act="Espreitar" href={"/" + area.id} name={area.name} why={area.why} image={"image" in area ? area.image : undefined}/>)}
  </Panel>;
}
