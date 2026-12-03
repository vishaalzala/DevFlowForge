const object = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const own = (obj,key) => Object.hasOwn(obj,key);
const validText = x => typeof x === 'string' && x.trim().length > 0;
function requireObject(x,label) { if(!object(x)) throw Error(label+' must be an object'); }
function checkMetadata(doc,label) {
  requireObject(doc,label);
  if (!validText(doc.revision) || !validText(doc.environment) || !validText(doc.source)) throw Error(label+' needs revision, environment, source');
  if(typeof doc.complete!=='boolean') throw Error(label+' needs explicit complete flag');
}
function fields(expected, actual, scope, complete, findings) {
  requireObject(expected,scope+' expected fields');
  if(actual!==undefined) requireObject(actual,scope+' observed fields');
  for (const [name, rule] of Object.entries(expected)) {
    requireObject(rule,scope+'.'+name);
    const keys=Object.keys(rule);
    if (!keys.length || keys.some(k=>!['type','nullable','required'].includes(k))) throw Error('Unsupported or empty field rule: '+scope+'.'+name);
    if (own(rule,'type')&&!validText(rule.type)) throw Error('Invalid expected type');
    for (const k of ['nullable','required']) if(own(rule,k)&&typeof rule[k]!=='boolean') throw Error('Invalid expected '+k);
    const field = scope+'.'+name;
    if (!actual || !own(actual,name)) { findings.push({path:field,code:'missing-field',status:complete?'fail':'not_verified'}); continue; }
    const observed=actual[name]; requireObject(observed,field+' observed');
    for(const k of keys) {
      if(!own(observed,k)||observed[k]===null||observed[k]===undefined) findings.push({path:field+'.'+k,code:'unknown-attribute',status:'not_verified'});
      else if(observed[k]!==rule[k]) findings.push({path:field+'.'+k,code:'contract-mismatch',status:'fail'});
    }
  }
}
export function compareContracts(expected,observed) {
  checkMetadata(expected,'expected');checkMetadata(observed,'observed');
  const findings=[];
  const stale=expected.revision!==observed.revision||expected.environment!==observed.environment;
  if(expected.revision!==observed.revision) findings.push({path:'revision',code:'revision-mismatch',status:'not_verified'});
  if(expected.environment!==observed.environment) findings.push({path:'environment',code:'environment-mismatch',status:'not_verified'});
  if(!observed.complete) findings.push({path:'snapshot',code:'partial-snapshot',status:'not_verified'});
  for(const section of ['tables','apis']) {
    requireObject(expected[section]??{},'expected '+section);
    requireObject(observed[section]??{},'observed '+section);
  }
  const tables=expected.tables??{}, apis=expected.apis??{}, migrations=expected.migrations??[];
  if(!Array.isArray(migrations)||!migrations.every(validText)||!Array.isArray(observed.migrations??[])||!(observed.migrations??[]).every(validText)) throw Error('Migrations must be arrays of nonempty identifiers');
  let assertions=migrations.length;
  for(const [name,rule] of Object.entries(tables)) {
    requireObject(rule,'expected table');
    requireObject(rule.columns,'expected columns');
    assertions+=Object.keys(rule.columns).length || 1;
    const actual=own(observed.tables??{},name)?observed.tables[name]:undefined;
    if(!actual) findings.push({path:'tables.'+name,code:'missing-table',status:observed.complete?'fail':'not_verified'});
    else fields(rule.columns,actual.columns,'tables.'+name+'.columns',observed.complete,findings);
  }
  for(const [name,rule] of Object.entries(apis)) {
    requireObject(rule,'expected API');
    if(!own(rule,'request')&&!own(rule,'response')) throw Error('API requires request or response field contract');
    const actual=own(observed.apis??{},name)?observed.apis[name]:undefined;
    for(const side of ['request','response']) if(own(rule,side)) { requireObject(rule[side],'expected API fields'); assertions+=Object.keys(rule[side]).length||1; }
    if(!actual) {findings.push({path:'apis.'+name,code:'missing-api',status:observed.complete?'fail':'not_verified'});continue;}
    for(const side of ['request','response']) if(own(rule,side)) fields(rule[side],actual[side],'apis.'+name+'.'+side,observed.complete,findings);
  }
  for(const migration of migrations) if(!(observed.migrations??[]).includes(migration)) findings.push({path:'migrations.'+migration,code:'missing-migration',status:observed.complete?'fail':'not_verified'});
  if(!assertions) throw Error('No expected contract assertions');
  if(stale) for(const f of findings) if(f.status==='fail') { f.status='not_verified'; f.reason='snapshot-context-mismatch'; }
  return {revision:observed.revision,environment:observed.environment,assertions,findings,status:findings.some(x=>x.status==='fail')?'fail':findings.length?'not_verified':'pass',scope:'declared-normalized-snapshots-only'};
}
