// SHARED PATTERN: do not edit in a site repo.
// Source: github.com/4LeggedIT/internal-tools
//   4leggedit-websites/templates-sources/tools/animal-sync/
// Change it there, then sync it to every site.
// NormalizedPet: the one shape every adapter must produce. Providers never leak past this.
export const REQUIRED = ["id", "source", "sourceId", "name", "species", "status", "images", "eligible"];

/** @typedef {{id:string,source:string,sourceId:string,name:string,alias?:string,customId?:string,species:string,status:string,
 *  eligible:boolean,ineligibleReason?:string,images:string[],breed:string[],color:string[],
 *  ageCategory?:string,sex?:string,size?:string,coatLength?:string,weight?:string,adoptionFee?:number,description?:string,temperament:string[],
 *  goodWith:{dogs?:boolean,kids?:boolean,cats?:boolean},goodWithOther?:string[],specialNeeds?:string[],tags?:string[],badWithOther?:string[],houseTrained?:boolean,spayed?:boolean,microchipped?:true,vaccinated?:true,createdAt?:string,updatedAt?:string}} NormalizedPet */

export function assertNormalized(p, adapterName = "adapter") {
  for (const k of REQUIRED) {
    if (p[k] === undefined || p[k] === null) throw new Error(`${adapterName}: pet missing "${k}" (${p.sourceId ?? "?"})`);
  }
  if (p.id !== `${p.source}:${p.sourceId}`) throw new Error(`${adapterName}: id must be "<source>:<sourceId>", got ${p.id}`);
  if (!Array.isArray(p.images)) throw new Error(`${adapterName}: images must be an array`);
  return p;
}
