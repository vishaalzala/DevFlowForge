import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync, realpathSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const extensions = ['.ts', '.tsx', '.js', '.jsx', '.mts', '.cts', '.mjs', '.cjs'];
const skip = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', 'vendor']);
const portable = p => p.split(path.sep).join('/');
const validFile = p => typeof p === 'string' && p.length > 0 && !path.isAbsolute(p) &&
  !p.split('/').some(x => x === '..' || skip.has(x)) && extensions.some(x => p.endsWith(x));
const within = (root, p) => p === root || p.startsWith(root + path.sep);

export function inventory(root, { maxFiles = 5000, maxBytes = 1024 * 1024 } = {}) {
  root = realpathSync(root);
  if (!Number.isInteger(maxFiles) || maxFiles < 1 || maxFiles > 20000 ||
      !Number.isInteger(maxBytes) || maxBytes < 1 || maxBytes > 4 * 1024 * 1024) throw Error('Invalid inventory bounds');
  const gitRoot = realpathSync(execFileSync('git', ['-C', root, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim());
  if (gitRoot !== root) throw Error('Use the Git repository root');
  const revision = execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const candidates = execFileSync('git', ['-C', root, 'ls-files', '-z'], { maxBuffer: 16 * 1024 * 1024 }).toString().split('\0').filter(validFile);
  const sources = {};
  const skipped = [];
  for (const file of [...new Set(candidates)].sort()) {
    if (Object.keys(sources).length >= maxFiles) { skipped.push({ file, reason: 'file-limit' }); continue; }
    const absolute = path.resolve(root, file);
    try {
      const stat = lstatSync(absolute);
      if (!stat.isFile() || stat.isSymbolicLink() || !within(root, realpathSync(absolute))) { skipped.push({ file, reason: 'unsafe-file' }); continue; }
      if (stat.size > maxBytes) { skipped.push({ file, reason: 'size-limit' }); continue; }
      sources[file] = readFileSync(absolute, 'utf8');
    } catch { skipped.push({ file, reason: 'unreadable' }); }
  }
  return { revision, sources, skipped, dirty: execFileSync('git', ['-C', root, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).trim().length > 0 };
}

export function analyze(sources, { changed = [], aliases = {} } = {}) {
  const files = Object.keys(sources).filter(validFile).sort();
  const known = new Set(files);
  const edges = [], unresolved = [], external = [];
  if (!files.length) throw Error('No supported tracked source files');
  if (!Array.isArray(changed) || changed.some(f => !known.has(f))) throw Error('Changed paths must be inventoried source files; handle deleted/untracked paths separately');
  if (!aliases || Array.isArray(aliases) || typeof aliases !== 'object') throw Error('Invalid aliases');
  for (const [prefix, dir] of Object.entries(aliases)) {
    if (!prefix.endsWith('/') || !prefix || typeof dir !== 'string' || path.posix.isAbsolute(dir) || dir.split('/').includes('..')) throw Error('Alias must map a prefix to a repository-relative directory');
  }
  function resolve(from, spec) {
    let base;
    if (spec.startsWith('./') || spec.startsWith('../')) base = path.posix.normalize(path.posix.join(path.posix.dirname(from), spec));
    else {
      const prefix = Object.keys(aliases).sort((a,b)=>b.length-a.length).find(p=>spec.startsWith(p));
      if (!prefix) return { external: true };
      base = path.posix.normalize(path.posix.join(aliases[prefix], spec.slice(prefix.length)));
    }
    if (base === '..' || base.startsWith('../') || path.posix.isAbsolute(base)) return {};
    const stem = base.replace(/\.(mjs|cjs|js|jsx)$/, '');
    const candidates = [...new Set([base, ...extensions.map(e=>base+e), ...extensions.map(e=>stem+e), ...extensions.map(e=>base+'/index'+e)])].filter(p=>known.has(p));
    return candidates.length === 1 ? { to: candidates[0] } : { ambiguous: candidates.length > 1 };
  }
  for (const file of files) {
    const ast = ts.createSourceFile(file, sources[file], ts.ScriptTarget.Latest, true);
    for (const err of ast.parseDiagnostics || []) unresolved.push({ file, line: ast.getLineAndCharacterOfPosition(err.start || 0).line+1, reason:'parse-error' });
    function visit(node) {
      let spec, kind;
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) { spec = node.moduleSpecifier; kind = ts.isImportDeclaration(node) ? 'import' : 're-export'; }
      else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) { spec = node.moduleReference.expression; kind='import-equals'; }
      else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) { spec = node.arguments[0]; kind = 'call-reference'; }
      if (kind && spec) {
        const line = ast.getLineAndCharacterOfPosition(spec.getStart(ast)).line + 1;
        if (!ts.isStringLiteralLike(spec)) unresolved.push({file,line,kind,reason:'nonliteral-reference'});
        else {
          const result = resolve(file,spec.text);
          if (result.to) edges.push({from:file,to:result.to,line,kind,evidence:'syntactic-reference'});
          else if (result.external) external.push({file,line,kind,reason:'package-or-unconfigured-alias'});
          else unresolved.push({file,line,kind,reason:result.ambiguous?'ambiguous-local-reference':'unresolved-local-reference'});
        }
      }
      ts.forEachChild(node,visit);
    }
    visit(ast);
  }
  const reverse = new Map();
  for (const e of edges) { if (!reverse.has(e.to)) reverse.set(e.to,new Set()); reverse.get(e.to).add(e.from); }
  const impacted = new Set(changed), queue = [...changed];
  while (queue.length) for (const caller of reverse.get(queue.shift()) || []) if (!impacted.has(caller)) { impacted.add(caller); queue.push(caller); }
  return {files,edges,unresolved,external,changed,impacted:[...impacted].sort(),coverage:'bounded-static-syntax',limitations:['No runtime call graph, database, route or permission proof','Packages, unconfigured aliases, generated code, dynamic references and untracked files require separate review']};
}

export function scanRepository(root, options={}) {
  const {revision,sources,skipped,dirty}=inventory(root,options);
  return {revision,dirty,skipped,...analyze(sources,options)};
}
