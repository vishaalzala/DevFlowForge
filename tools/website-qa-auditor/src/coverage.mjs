import { isSafeNavigation } from './policy.mjs';
export function workflowCoverage(plan, report, config) {
  if (!plan || typeof plan !== 'object' || !Array.isArray(plan.pages) || !Array.isArray(plan.workflows) || (!plan.pages.length && !plan.workflows.length) || plan.pages.length>1000 || plan.workflows.length>60) throw Error('Coverage requires bounded, nonempty declared page/workflow inventory');
  const pageKeys = new Set(), ids = new Set();
  const pages = plan.pages.map(row => {
    if(!row || typeof row.path!=='string' || !row.path.startsWith('/') || !isSafeNavigation(row.path, config.baseUrl, config) || typeof row.viewport!=='string' || !row.viewport.trim()) throw Error('Invalid or unapproved coverage page');
    const key = row.path+'\0'+row.viewport;
    if(pageKeys.has(key)) throw Error('Duplicate coverage page'); pageKeys.add(key);
    const matches=(report.pages??[]).filter(p=>p.path===row.path&&p.viewport===row.viewport);
    const failed=matches.some(p=>(p.findings??[]).some(f=>['high','critical'].includes(f.severity)||['navigation','cross-origin-redirect','readiness-timeout'].includes(f.type)));
    return {path:row.path,viewport:row.viewport,status:!matches.length?'not-run':failed?'fail':'inspected'};
  });
  const workflows = plan.workflows.map(row => {
    if(!row||typeof row.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(row.id)||ids.has(row.id)) throw Error('Invalid or duplicate coverage workflow ID');
    ids.add(row.id);
    const matches=(report.workflows??[]).filter(w=>w.id===row.id);
    const status=matches.length!==1?'not-run':matches[0].status==='fail'?'fail':matches[0].status==='pass'&&Number.isInteger(matches[0].assertionsPassed)&&matches[0].assertionsPassed>0?'pass':'not-run';
    return {id:row.id,status};
  });
  const all=[...pages,...workflows];
  return {pages,workflows,status:all.some(x=>x.status==='fail')?'fail':all.some(x=>x.status==='not-run')?'not_verified':'pass',scope:'declared-inventory-only; inspected pages are not functional tests'};
}
