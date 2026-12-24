import Link from "next/link";
import { notFound } from "next/navigation";
import { serverActivities, serverMap, recordMetric } from "@/lib/platform-server";
import { fetchActivity, fetchActivities, activityPlace, activityPrice, contactHref, days } from "@/lib/activities";
import { getCatalog } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { ActivityCards } from "@/components/activity-discovery";
import { ActivityActions } from "@/components/activity-detail-actions";

const sessionDate = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "short", timeZone: "UTC" });

export default async function Page({params}: {params: Promise<{id: string}>}) {
  if (!await serverActivities()) notFound();
  const {id} = await params;
  if (!/^\d+$/.test(id)) notFound();
  const activity = await fetchActivity(id);
  if (!activity) notFound();

  const d = activity.data;
  const [catalog, matches, session, mapEnabled] = await Promise.all([
    getCatalog(), fetchActivities({categoryId:d.categoryId, size:"7"}).catch(() => ({items:[]})),
    getSession(), serverMap(), recordMetric("ACTIVITY","visualizacao")
  ]);
  const related = matches.items.filter(item => item.id !== activity.id);
  const rules = d.rules.filter(rule => !rule.paused);
  const upcoming = activity.sessions.filter(s => Date.parse(s.startsAt) > Date.now()).slice(0,8);
  const price = activityPrice(d);
  const contacts = Object.entries(d.contacts);
  const location = activityPlace(d, catalog.islands);
  const mapQuery = new URLSearchParams({
    layers:"atividades", context:d.country === "CV" ? "domestic" : "diaspora",
    country:d.country, region:d.region, city:d.city
  });

  return <article className="activities-page activity-profile">
    <Link href="/atividades">← Aulas e Atividades</Link>
    <div className="activity-detail">
      <header>
        <p className="activity-meta">{d.subcategory || activity.categoryName}{activity.example && " · Atividade fictícia de demonstração"}</p>
        <h1>{d.title}</h1>
        <p>{[location, d.format !== location && d.format, d.groupType].filter(Boolean).join(" · ")}</p>
      </header>
      <section className="activity-overview" aria-label="Descrição da atividade">
        {activity.images[0] && <a href={activity.images[0]} aria-label="Ver fotografia completa">
          <img className="activity-cover" src={activity.images[0]} alt={d.title}/>
        </a>}
        {activity.images.length > 1 && <div className="activity-photos">
          {activity.images.slice(1).map((src,i) => <a key={src} href={src}>
            <img src={activity.thumbnails[i+1] || src} alt={`Fotografia ${i+2}`} loading="lazy"/>
          </a>)}
        </div>}
        <p className="activity-description">{d.description}</p>
        {d.materials && <p><strong>Materiais</strong> · {d.materials}</p>}
        {d.instructions && <p>{d.instructions}</p>}
        {d.businessId && <Link href={"/businesses/"+d.businessId}>Ver perfil do negócio</Link>}
      </section>
      <section className="activity-facts" aria-label="Informações e contactos">
        <h2>{d.instructor}</h2>
        <p>{[d.level === "Todos" ? "Todos os níveis" : d.level, d.language, d.minimumAge != null && d.minimumAge+"+ anos"].filter(Boolean).join(" · ")}</p>
        {d.audience && <p>{d.audience}</p>}
        {price && <p className="activity-fee">{price}</p>}
        {rules.length ? <>
          <h3>Horário semanal</h3>
          {rules.map(r => <div className="activity-time" key={r.id}>
            <span>{days[r.weekday-1]}</span>
            <span>{r.startTime.slice(0,5)} – {r.endTime.slice(0,5)}{r.capacity ? " · "+r.capacity+" lugares" : ""}</span>
          </div>)}
          <small>{d.zone === "Atlantic/Cape_Verde" ? "Hora de Cabo Verde" : "Fuso horário: "+d.zone}</small>
          {upcoming.length > 0 && <details>
            <summary>Próximas sessões</summary>
            {upcoming.map(s => <div className="activity-time" key={s.date+s.ruleId}>
              <time dateTime={s.date}>{sessionDate.format(new Date(s.date+"T12:00:00Z"))}</time>
              <span>{s.startTime.slice(0,5)} – {s.endTime.slice(0,5)}</span>
            </div>)}
          </details>}
        </> : <p>Horário a combinar diretamente.</p>}
        {contacts.length > 0 && <div className="activity-contacts">
          <h3>Contactar diretamente</h3>
          {contacts.map(([key,value]) => <a key={key} href={contactHref(key,value)}>{key}: {value}</a>)}
        </div>}
        {activity.example && <small>Sem contactos reais.</small>}
        {d.format !== "Online" && mapEnabled && <Link href={"/mapa?"+mapQuery}>Ver localidade no mapa</Link>}
        <ActivityActions id={activity.id} authenticated={!!session}/>
      </section>
    </div>
    {related.length > 0 && <section className="activity-related">
      <h2>Atividades relacionadas</h2>
      <ActivityCards items={related} islands={catalog.islands}/>
    </section>}
  </article>;
}
