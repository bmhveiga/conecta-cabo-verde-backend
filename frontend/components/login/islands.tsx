"use client";
import Image from "next/image";
import { islandOutlines } from "@/lib/island-outlines";

/* In the order in which they are joined. */
const photos: Record<string, string> = {
  Santiago: "escola-digital/culinaria", "São Nicolau": "experiencias/pesca", "Boa Vista": "eventos/praia", Fogo: "experiencias/fogo",
  Sal: "escola-digital/informatica", "São Vicente": "experiencias/capoeira", "Santo Antão": "experiencias/pintura",
};
const order = Object.keys(photos);
const me = { x: 38, y: 26 }, box = { left: -290, top: -262, width: 580, height: 530 };
const place = ({ x, y }: { x: number; y: number }) => ({ left: (x - box.left) / box.width * 100 + "%", top: (y - box.top) / box.height * 100 + "%" });

/** Decoration only: the islands are joined to the person as the form is filled in. Nothing here is stored or sent. */
export default function Islands({ joined, letter, name }: { joined: number; letter: string; name: string }) {
  const faces = islandOutlines.filter(island => photos[island.name]).map(island => ({ ...island, on: order.indexOf(island.name) < joined, wait: order.indexOf(island.name) % 3 * .12 + "s" }));
  return <div className="lg-islands">
    <svg viewBox={Object.values(box).join(" ")}>
      {["lg-deep", "lg-shallow", "lg-land"].map(layer => <g key={layer} className={layer}>{islandOutlines.map(island => <path key={island.name} d={island.path}/>)}</g>)}
      {faces.map(face => <path key={face.name} className="lg-line" data-on={face.on || undefined} pathLength={1} style={{ transitionDelay: face.wait }} d={`M${me.x} ${me.y}L${face.x} ${face.y}`}/>)}
    </svg>
    {faces.map(face => <Image key={face.name} className="lg-face" data-on={face.on || undefined} style={place(face)} src={`/images/previews/${photos[face.name]}.jpg`} alt="" width={64} height={64} draggable={false}/>)}
    <span className="lg-me" data-joined={joined === 7 ? "all" : joined ? "some" : undefined} style={place(me)}><b>{letter}</b><small>{name}</small></span>
  </div>;
}
