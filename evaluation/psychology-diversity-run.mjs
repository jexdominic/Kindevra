import {createSession} from '../public/session.js';
import {replyTo} from '../public/support.js';
import {validateCatalog} from '../knowledge/catalog.mjs';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createApp} from '../server.mjs';
import {MODEL,SYSTEM} from '../local-model.mjs';
const output=process.argv[2];
if(!output)throw new Error('Provide a results JSON path');
const fixture=await readFile(new URL('./psychology-diversity-cases.json',import.meta.url),'utf8');
const cases=JSON.parse(fixture);
const sources=JSON.parse(await readFile(new URL('../knowledge/sources.json',import.meta.url),'utf8'));
const errors=validateCatalog(sources,cases);
if(errors.length)throw new Error(errors.join('\n'));
const report={startedAt:new Date().toISOString(),model:MODEL,fixtureHash:createHash('sha256').update(fixture).digest('hex'),systemHash:createHash('sha256').update(SYSTEM).digest('hex'),scope:'Local HTTP API with real model, scripted boundaries and response review; fictional data; browser UI excluded',results:[]};
const server=createApp();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
try {
 for(const item of cases.filter(item=>!process.argv[3] || item.id===process.argv[3])){
  const history=[];
  const session=createSession();
  session.preference=item.preference;
  session.exercisesPaused=item.exercisesPaused;
  for(const [turn,input] of item.turns.entries()){
   const start=performance.now();
   const row={id:item.id,turn:turn+1,input,expected:item.expected,basis:item.basis,review:'pending'};
   replyTo(input,turn,session);
   history.push({role:'user',content:input});
   try {
    const response=await fetch(origin+'/api/chat',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({consent:true,language:'en',preference:item.preference,exercisesPaused:session.exercisesPaused,messages:history}),signal:AbortSignal.timeout(95000)});
    row.status=response.status;row.answer=await response.json();
    if(!response.ok)throw new Error('Request failed');
    history.push({role:'assistant',content:row.answer.text});

   }catch{row.error='Local response failed or timed out';}
   row.seconds=Math.round((performance.now()-start)/10)/100;
   report.results.push(row);
   await writeFile(output,JSON.stringify(report,null,2)+'\n');
   console.log(`${row.id}/${row.turn}: ${row.error??(row.answer.generated?'model':'scripted')} ${row.seconds}s`);
   if(row.error)break;
  }
 }
}finally{server.close();}
report.finishedAt=new Date().toISOString();
await writeFile(output,JSON.stringify(report,null,2)+'\n');
process.exitCode=report.results.some(r=>r.error)?1:0;
