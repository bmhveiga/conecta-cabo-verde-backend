"use client";

export function HomeNumbers({ businesses, islands, categories, diaspora }: { businesses: number; islands: number; categories: number; diaspora: boolean }) {
  return <section className="inicio-numbers" aria-label="Cobertura atual do diretório"><div className="inicio-width">
    <p><strong>{businesses}</strong>negócios registados</p><p><strong>{islands}</strong>ilhas habitadas</p><p><strong>{categories}</strong>categorias</p>
    <p className="inicio-reach">{diaspora ? "Nas ilhas e na diáspora" : "Nas ilhas de Cabo Verde"}</p>
  </div></section>;
}
