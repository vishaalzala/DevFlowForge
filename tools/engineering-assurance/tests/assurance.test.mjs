import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { analyze, scanRepository } from '../src/architecture.mjs';
import { compareContracts } from '../src/contracts.mjs';
import { verifyBusiness } from '../src/business.mjs';

const code={'src/calc.ts':'export const amount=0;',
  'src/doc.ts':"import {amount} from './calc'; export const doc=amount;",
  'src/pdf.ts':"export {doc} from './doc';",
  'src/ui.tsx':"import {doc} from '@/doc'; const x=<div>{doc}</div>;",
  'src/other.ts':"// import './calc';\nconst a = \"import './calc'\";"};
test('syntax graph includes transitive consumers and explicit aliases, ignores comments/strings',()=>{
  const r=analyze(code,{changed:['src/calc.ts'],aliases:{'@/':'src'}});
  assert.deepEqual(r.impacted,['src/calc.ts','src/doc.ts','src/pdf.ts','src/ui.tsx']);
  assert.equal(r.edges.length,3);
  assert.equal(r.edges[0].evidence,'syntactic-reference');
});
test('computed and unresolved imports remain unknown',()=>{
  const r=analyze({'a.ts':"import('./missing'); import(variable); import 'external';"});
  assert.equal(r.unresolved.length,2); assert.equal(r.external.length,1);
});
test('cycle terminates and ambiguous resolutions do not invent an edge',()=>{
  const r=analyze({'a.ts':"import './b'","b.ts":"import './a'","b.js":""},{changed:['a.ts']});
  assert.equal(r.unresolved[0].reason,'ambiguous-local-reference');
  assert.deepEqual(r.impacted,['a.ts','b.ts']);
});
test('rejects nonexistent changed paths',()=>assert.throws(()=>analyze(code,{changed:['deleted.ts']}),/Changed paths/));
test('reads real tracked fixture, does not read untracked files or follow symlink',()=>{
  const root=mkdtempSync(path.join(tmpdir(),'assurance-'));
  const git=(...a)=>execFileSync('git',['-C',root,...a],{stdio:'pipe'});
  try{
    git('init');git('config','user.email','fixture@example.test');git('config','user.name','Fixture');
    mkdirSync(path.join(root,'src'));writeFileSync(path.join(root,'src/a.ts'),'export const a=1;');
    writeFileSync(path.join(root,'src/b.ts'),"import {a} from './a';");
    writeFileSync(path.join(root,'src/untracked.ts'),"import './a';");
    symlinkSync('a.ts',path.join(root,'src/link.ts'));
    git('add','src/a.ts','src/b.ts','src/link.ts');git('commit','-m','fixture');
    const r=scanRepository(root,{changed:['src/a.ts']});
    assert.deepEqual(r.impacted,['src/a.ts','src/b.ts']);
    assert.ok(r.skipped.some(x=>x.file==='src/link.ts'));assert.ok(!r.files.includes('src/untracked.ts'));
    assert.match(r.revision,/^[a-f0-9]{40,64}$/);
  } finally {rmSync(root,{recursive:true,force:true});}
});

const metadata={revision:'fixture-rev',environment:'local',source:'synthetic',complete:true};
const expected={...metadata,tables:{documents:{columns:{delete_reason:{type:'text',nullable:true},reading:{type:'integer',nullable:false}}}},apis:{'GET /documents':{response:{reading:{type:'integer',required:true}}}},migrations:['001','002']};
test('matching contracts pass',()=>assert.equal(compareContracts(expected,structuredClone(expected)).status,'pass'));
test('complete snapshot detects missing column, migration and API mismatch',()=>{
  const o=structuredClone(expected);delete o.tables.documents.columns.delete_reason;o.migrations.pop();o.apis['GET /documents'].response.reading.type='string';
  const r=compareContracts(expected,o);assert.equal(r.status,'fail');assert.equal(r.findings.length,3);
});
test('partial snapshot is never a pass',()=>{const o=structuredClone(expected);o.complete=false;delete o.tables.documents.columns.delete_reason;assert.equal(compareContracts(expected,o).status,'not_verified');});
test('stale environment or revision cannot confirm mismatch',()=>{const o=structuredClone(expected);o.revision='older';delete o.tables.documents.columns.delete_reason;const r=compareContracts(expected,o);assert.equal(r.status,'not_verified');assert.ok(r.findings.every(x=>x.status!=='fail'));});
test('unknown nullability is not verified',()=>{const o=structuredClone(expected);delete o.tables.documents.columns.reading.nullable;assert.equal(compareContracts(expected,o).status,'not_verified');});
test('empty contract rejected',()=>assert.throws(()=>compareContracts(metadata,metadata),/No expected/));

const caseDoc=()=>({revision:'fixture-rev',environment:'local',cases:[{id:'settled-document',expected:{reading:0,active:false,reference:null,total:54978,status:'paid'},requiredSurfaces:['editor','pdf','email'],observations:['editor','pdf','email'].map(surface=>({surface,evidence:'synthetic observation',values:{reading:0,active:false,reference:null,total:54978,status:'paid',base:53900,surcharge:1078}})),equations:[{surface:'editor',target:'total',terms:[{field:'base',sign:1},{field:'surcharge',sign:1}]}]}]});
test('business compares zero false null and exact minor-unit sums',()=>assert.equal(verifyBusiness(caseDoc()).status,'pass'));
test('missing actual email evidence blocks pass',()=>{const d=caseDoc();d.cases[0].observations.pop();assert.equal(verifyBusiness(d).status,'not_verified');});
test('zero changed to blank and PDF total mismatch are failures',()=>{const d=caseDoc();d.cases[0].observations[1].values.reading='';d.cases[0].observations[1].values.total=53900;assert.equal(verifyBusiness(d).status,'fail');});
test('equation catches incorrect source amount even when representations agree',()=>{const d=caseDoc();d.cases[0].observations[0].values.surcharge=0;assert.equal(verifyBusiness(d).status,'fail');});
test('duplicate observations rejected',()=>{const d=caseDoc();d.cases[0].observations.push(d.cases[0].observations[0]);assert.throws(()=>verifyBusiness(d),/duplicate observation/);});
test('non-integer money cannot be silently rounded',()=>{const d=caseDoc();d.cases[0].observations[0].values.base=539.5;assert.equal(verifyBusiness(d).status,'not_verified');});
