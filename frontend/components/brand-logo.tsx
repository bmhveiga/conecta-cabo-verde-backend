import {brand} from "@/lib/brand";

export function BrandLogo({dark=false, decorative=false}:{dark?:boolean;decorative?:boolean}){
  return <img className="brand-lockup" src={dark?"/brand/logo-dark.svg":"/brand/logo.svg"} width={289} height={64} alt={decorative?"":brand.name}/>;
}
