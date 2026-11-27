import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const env=Object.fromEntries(readFileSync(resolve(root,'frontend/.env.local'),'utf8').split(/\r?\n/).map(v=>v.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map(v=>[v[1],v[2]]));
const accounts=JSON.parse(readFileSync(resolve(root,'output/acesso-demonstracao.json'),'utf8'));
const checks=[];
async function call(path,method='GET',body,token){
 const r=await fetch((env.BACK4APP_SERVER_URL||'https://parseapi.back4app.com')+'/'+path,{method,headers:{'Content-Type':'application/json','X-Parse-Application-Id':env.BACK4APP_APP_ID,'X-Parse-REST-API-Key':env.BACK4APP_REST_KEY,...(token?{'X-Parse-Session-Token':token}:{})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
 return {status:r.status,data:await r.json()};
}
function ok(name){checks.push(name);console.log('OK:',name);}
let created, token;
try {
 const state=await call('functions/estadoEntrega','POST',{});
 assert.equal(state.data.result.versao,'entrega-final-2026-11-27');ok('Versão do Cloud Code confirmada pela API');
 const login=await call('login','POST',{username:accounts[0].email,password:accounts[0].senha});
 assert.equal(login.status,200);token=login.data.sessionToken;
 const other=await call('login','POST',{username:accounts[1].email,password:accounts[1].senha});
 assert.equal(other.status,200);
 const r=await call('classes/Processo','POST',{numero:'CLOUD-'+Date.now(),titulo:'Teste descartável de regra',status:'Em andamento',ACL:{'*':{read:true,write:true}},dono:{__type:'Pointer',className:'_User',objectId:other.data.objectId}},token);
 assert.equal(r.status,201);created=r.data.objectId;
 const saved=await call('classes/Processo/'+created,'GET',undefined,token);
 assert.equal(saved.data.dono.objectId,login.data.objectId);assert.equal(saved.data.ACL['*'],undefined);ok('Cloud Code força dono e ACL privada mesmo em chamada direta');
 const denied=await call('classes/Processo/'+created,'GET',undefined,other.data.sessionToken);
 assert.equal(denied.status,404);ok('ACL bloqueia leitura direta por outra conta');
 const invalid=await call('classes/Processo/'+created,'PUT',{status:'inventado'},token);
 assert.equal(invalid.data.code,142);ok('Validação de situação no Cloud Code');
 const ref=await call('classes/Categoria','POST',{nome:'Teste descartável'},token);
 assert.equal(ref.data.code,119);ok('Cloud Code recusa criação direta de referência');
 const reset=await call('requestPasswordReset','POST',{email:accounts[0].email});
 assert.equal(reset.status,200);ok('Back4App aceita pedido de recuperação de senha (entrega de e-mail não verificada)');
} finally {
 if(created&&token)await call('classes/Processo/'+created,'DELETE',undefined,token);
 writeFileSync(resolve(root,'output/regras-cloud.json'),JSON.stringify({instante:new Date().toISOString(),testes:checks},null,2));
}
