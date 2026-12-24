import "server-only";
import { getApprovedBusinesses, type Business } from "./business";
import { getCatalog, type Catalog } from "./catalog";
import { getSession } from "./session";
import { accountDestination } from "./modules";

export async function loadDirectory() {
  let businesses: Business[] = [];
  let catalog: Catalog = {categories: [], islands: []};
  let error = false;
  const sessionPromise=getSession();
  try { [businesses,catalog]=await Promise.all([getApprovedBusinesses(),getCatalog()]); }
  catch {businesses=[];error=true;}
  const session=await sessionPromise;
  return {businesses,catalog,error,listHref:accountDestination(session?.role??null),session};
}
