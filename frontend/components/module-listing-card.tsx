import type { PreviewListing } from "@/lib/modules";
import { Card, MediaImage } from "./ui/primitives";

export function ModuleListingCard({ item }: {item: PreviewListing}) {
  return <Card className="module-preview-card">
    <MediaImage src={item.image} alt="" width={506} height={506}/>
    <div className="module-card-body">
      <p className="module-card-category">{item.category}</p><h3>{item.title}</h3><p className="module-card-detail">{[item.location,item.detail].join(" · ")}</p>
      <p className="module-card-description">{item.description}</p><p className="module-card-price">{item.price}</p>
    </div>
  </Card>;
}
