import { CardRow } from "./home/rows";
import { fetchMarket, marketPrice } from "@/lib/market";
import { fetchActivities } from "@/lib/activities";
import { shortPlace } from "@/lib/home-cards";
import { featuredFirst, type PublicPlatform } from "@/lib/platform-server";
import type { Island } from "@/lib/catalog";

export async function HomeDiscovery({ islands, market, activities, state }: { islands: Island[]; market: boolean; activities: boolean; state: PublicPlatform }) {
  const [ads, classes] = await Promise.all([market ? fetchMarket({ size: "12" }).catch(() => null) : null, activities ? fetchActivities({ size: "12" }).catch(() => null) : null]);
  return <>
    {market && <CardRow id="novidades" tinted href="/mercado" title="Novidades no Mercado" cards={ads && featuredFirst(ads.items, state.featured, "market").slice(0, 6).map(a => ({
      href: "/mercado/" + a.id, title: a.title, image: a.thumbnails[0], price: marketPrice(a), place: shortPlace(a, islands), example: a.example }))}/>}
    {activities && <CardRow id="aulas" href="/atividades" title="Aulas e atividades para descobrir" cards={classes && featuredFirst(classes.items, state.featured, "activity").slice(0, 6).map(a => ({
      href: "/atividades/" + a.id, title: a.data.title, image: a.thumbnails[0], detail: a.data.subcategory, place: shortPlace(a.data, islands), example: a.example }))}/>}
  </>;
}
