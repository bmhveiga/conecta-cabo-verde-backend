import Link from "next/link";
import { Card, MediaImage, Badge } from "../ui/primitives";
import { categoryName, displayPrice, locationName, type Ad } from "@/lib/classifieds";
import type { Island } from "@/lib/catalog";

export function AdCard({ad,islands}:{ad:Ad;islands:readonly Island[]}){
  return <Card className="classified-card"><Link className="classified-card-link" href={"/mercado/"+ad.id}>
    <MediaImage src={ad.images[0]} width={506} height={338} alt=""/>
    <div className="classified-card-body"><div className="classified-card-top"><Badge>{categoryName(ad.categoryId)}</Badge><time dateTime={ad.date}>{ad.date.slice(8,10)}/{ad.date.slice(5,7)}</time></div>
    <h3>{ad.title}</h3><strong className="classified-price">{displayPrice(ad)}</strong><p>{locationName(ad,islands)}</p><small>{ad.type}{ad.condition?" · "+ad.condition:""}</small></div></Link></Card>;
}
