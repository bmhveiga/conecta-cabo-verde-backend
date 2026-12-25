import Link from "next/link";
import { Panel, Thumb } from "./parts";

/** Escola Digital is only a preview, so there are no courses or progress to show yet. */
export function Courses() {
  return <Panel title="Os seus cursos vão ficar aqui">
    <div className="pa-row pa-courses"><Thumb image="/images/previews/escola-digital/informatica.jpg" title="Escola Digital"/>
      <div className="pa-row-text"><strong>A Escola Digital está em preparação</strong><span>Quando abrir, encontra aqui os cursos que começar e continua de onde ficou.</span></div>
      <Link className="pa-button" href="/escola-digital">Espreitar a Escola Digital</Link></div>
  </Panel>;
}
