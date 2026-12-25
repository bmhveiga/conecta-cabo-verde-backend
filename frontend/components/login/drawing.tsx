"use client";
import { useEffect, useState, type ComponentType } from "react";

type Props = { joined: number; letter: string; name: string };
/** Loaded after the form is ready. If it cannot load, the green panel and the sentence remain. */
export function Drawing(props: Props) {
  const [Islands, setIslands] = useState<ComponentType<Props>>();
  useEffect(() => {
    let here = true;
    import("./islands").then(module => { if (here) setIslands(() => module.default); }, () => undefined);
    return () => { here = false; };
  }, []);
  return <div className="lg-sea" aria-hidden="true">{Islands && <Islands {...props}/>}<p>Descubra. Conecte-se. <span>Faça parte.</span></p></div>;
}
