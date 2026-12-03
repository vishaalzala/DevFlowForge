import { readFileSync } from 'node:fs';
import { scanRepository } from './architecture.mjs';
import { compareContracts } from './contracts.mjs';
import { verifyBusiness } from './business.mjs';
const read = p => JSON.parse(readFileSync(p,'utf8'));
const [mode,...args]=process.argv.slice(2);
try {
  let result;
  if(mode==='architecture'&&args.length>=1&&args.length<=2) result=scanRepository(args[0],args[1]?read(args[1]):{});
  else if(mode==='contracts'&&args.length===2) result=compareContracts(read(args[0]),read(args[1]));
  else if(mode==='business'&&args.length===1) result=verifyBusiness(read(args[0]));
  else throw Error('Usage: cli.mjs architecture <git-root> [options.json] | contracts <expected.json> <observed.json> | business <observations.json>');
  console.log(JSON.stringify(result,null,2));
  if(result.status==='fail') process.exitCode=1;
  else if(result.status==='not_verified') process.exitCode=2;
} catch(error) {console.error('Engineering assurance input error: '+error.message);process.exitCode=2;}
