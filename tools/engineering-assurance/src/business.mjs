import { isDeepStrictEqual } from 'node:util';
const object = x => x !== null && typeof x==='object' && !Array.isArray(x);
const validText = x => typeof x==='string' && x.trim().length>0;
export function verifyBusiness(doc) {
  if(!object(doc)||!validText(doc.revision)||!validText(doc.environment)||!Array.isArray(doc.cases)||!doc.cases.length) throw Error('Provide revision, environment and nonempty cases');
  const outcomes=[];
  const ids=new Set();
  for(const c of doc.cases) {
    if(!object(c)||!validText(c.id)||ids.has(c.id)||!object(c.expected)||!Object.keys(c.expected).length||!Array.isArray(c.requiredSurfaces)||!c.requiredSurfaces.length||!c.requiredSurfaces.every(validText)||new Set(c.requiredSurfaces).size!==c.requiredSurfaces.length||!Array.isArray(c.observations)) throw Error('Invalid or duplicate case');
    ids.add(c.id);
    const seen=new Map();
    for(const o of c.observations) {
      if(!object(o)||!validText(o.surface)||seen.has(o.surface)||!object(o.values)||!validText(o.evidence)) throw Error('Invalid or duplicate observation; evidence required');
      seen.set(o.surface,o);
    }
    const checks=[];
    for(const surface of c.requiredSurfaces) {
      const o=seen.get(surface);
      for(const [field,value] of Object.entries(c.expected)) checks.push({surface,field,status:!o||!Object.hasOwn(o.values,field)?'not_verified':isDeepStrictEqual(o.values[field],value)?'pass':'fail'});
    }
    for(const eq of c.equations??[]) {
      if(!object(eq)||!validText(eq.surface)||!c.requiredSurfaces.includes(eq.surface)||!validText(eq.target)||!Array.isArray(eq.terms)||!eq.terms.length||eq.terms.some(t=>!object(t)||!validText(t.field)||![1,-1].includes(t.sign))) throw Error('Invalid equation');
      const v=seen.get(eq.surface)?.values;
      const keys=[eq.target,...eq.terms.map(t=>t.field)];
      const valid=v&&keys.every(k=>Object.hasOwn(v,k)&&Number.isSafeInteger(v[k]));
      const ok=valid&&BigInt(v[eq.target])===eq.terms.reduce((sum,t)=>sum+BigInt(v[t.field])*BigInt(t.sign),0n);
      checks.push({surface:eq.surface,field:eq.target,kind:'minor-unit-equation',status:!valid?'not_verified':ok?'pass':'fail'});
    }
    outcomes.push({id:c.id,checks,status:checks.some(x=>x.status==='fail')?'fail':checks.some(x=>x.status==='not_verified')?'not_verified':'pass'});
  }
  return {revision:doc.revision,environment:doc.environment,outcomes,status:outcomes.some(x=>x.status==='fail')?'fail':outcomes.some(x=>x.status==='not_verified')?'not_verified':'pass',scope:'declared-observations-only'};
}
