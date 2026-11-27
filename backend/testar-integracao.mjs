import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const accounts=JSON.parse(readFileSync(resolve(root,'output/acesso-demonstracao.json'),'utf8'));
const origin=process.env.AMBAR_TEST_URL||'http://127.0.0.1:3015';
const results=[];
function client(){
  let cookie='';
  return async(path,method='GET',body,expected=200,extraHeaders={})=>{
    const response=await fetch(origin+path,{method,headers:{'Content-Type':'application/json',Cookie:cookie,Origin:origin,...extraHeaders},body:body===undefined?undefined:JSON.stringify(body),redirect:'manual'});
    const set=response.headers.getSetCookie();
    if(set.length)cookie=set.map(v=>v.split(';')[0]).join('; ');
    const data=await response.json().catch(()=>({}));
    assert.equal(response.status,expected,`${method} ${path}: ${response.status} ${JSON.stringify(data)}`);
    return {data,cookie,set};
  };
}
const a=client(), b=client(), anonymous=client();
const p='/api/back4app/classes/';
let caseId,taskId,commentId;
const test=async(name,fn)=>{await fn();results.push({teste:name,resultado:'aprovado'});console.log('OK:',name);};
try {
  await test('Rotas autenticadas recusam acesso anônimo',()=>anonymous(p+'Processo','GET',undefined,401));
  await test('Login recusa senha incorreta',()=>anonymous('/api/escritorio/conta/login','POST',{email:accounts[0].email,senha:'senha-incorreta'},401));
  await test('Login e cookie HttpOnly com SameSite',async()=>{const r=await a('/api/escritorio/conta/login','POST',accounts[0]);assert.match(r.set.join(';'),/HttpOnly/i);assert.match(r.set.join(';'),/SameSite=lax/i);assert.ok(!r.data.sessionToken);});
  await b('/api/escritorio/conta/login','POST',accounts[1]);
  await test('Conta e nome do escritório persistidos',async()=>{const r=await a('/api/escritorio/conta');assert.equal(r.data.empresa,accounts[0].empresa);});
  for(const entity of ['Processo','Providencia','Categoria','Responsavel','Movimentacao','Comentario'])await test('Dois registros persistidos: '+entity,async()=>{const r=await a(p+entity);assert.ok(r.data.results.length>=2);});
  await test('Outra conta não vê os registros da equipe',async()=>{const r=await b(p+'Processo');assert.equal(r.data.results.length,0);});
  await test('Validação de processo obrigatório',()=>a(p+'Processo','POST',{titulo:'',numero:'',status:'Em andamento'},400));
  await test('CSRF: origem externa recusada',async()=>{const csrf=await fetch(origin+p+'Processo',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.invalid'},body:'{}'});assert.equal(csrf.status,403);});
  await test('Processo: criar e recuperar no banco',async()=>{const r=await a(p+'Processo','POST',{numero:'TESTE-'+Date.now(),titulo:'Processo temporário de integração',status:'Em andamento',descricao:'Dado descartável criado pelo teste.'},201);caseId=r.data.objectId;const saved=await a(p+'Processo/'+caseId);assert.equal(saved.data.titulo,'Processo temporário de integração');});
  await test('Processo: editar e confirmar persistência',async()=>{await a(p+'Processo/'+caseId,'PUT',{numero:'TESTE-EDITADO',titulo:'Processo revisado',status:'Concluído',descricao:'Revisado'});const r=await a(p+'Processo/'+caseId);assert.equal(r.data.status,'Concluído');});
  await test('Acesso cruzado por ID recusado',()=>b(p+'Processo/'+caseId,'GET',undefined,404));
  await test('Atualização cruzada recusada',()=>b(p+'Processo/'+caseId,'PUT',{numero:'x',titulo:'x',status:'Em andamento'},404));
  await test('Vínculo com processo de outra conta recusado',()=>b(p+'Providencia','POST',{titulo:'Teste',descricao:'',status:'pendente',processo:{__type:'Pointer',className:'Processo',objectId:caseId}},404));
  await test('Providência: criar e recuperar',async()=>{const r=await a(p+'Providencia','POST',{titulo:'Providência de integração',descricao:'Teste descartável',status:'pendente',processo:{__type:'Pointer',className:'Processo',objectId:caseId}},201);taskId=r.data.objectId;assert.equal((await a(p+'Providencia/'+taskId)).data.status,'pendente');});
  await test('Providência: editar e confirmar persistência',async()=>{await a(p+'Providencia/'+taskId,'PUT',{titulo:'Providência revisada',descricao:'Teste',status:'concluida',processo:{__op:'Delete'}});assert.equal((await a(p+'Providencia/'+taskId)).data.status,'concluida');});
  await test('Comentário persistido e vinculado',async()=>{const r=await a(p+'Comentario','POST',{texto:'Comentário temporário',providencia:{__type:'Pointer',className:'Providencia',objectId:taskId}},201);commentId=r.data.objectId;assert.equal((await a(p+'Comentario/'+commentId)).data.texto,'Comentário temporário');});
  await test('Excluir comentário, providência e processo',async()=>{await a(p+'Comentario/'+commentId,'DELETE');commentId=null;await a(p+'Providencia/'+taskId,'DELETE');await a(p+'Providencia/'+taskId,'GET',undefined,404);taskId=null;await a(p+'Processo/'+caseId,'DELETE');await a(p+'Processo/'+caseId,'GET',undefined,404);caseId=null;});
  await test('Entidade de referência recusa gravação',()=>a(p+'Categoria','POST',{nome:'não permitido'},405));
  await test('Logout invalida acesso da sessão',async()=>{await a('/api/escritorio/conta/sair','POST',{});await a(p+'Processo','GET',undefined,401);});
} finally {
  // Limpeza somente dos IDs criados neste teste, nunca dos registros de demonstração.
  for(const [entity,id] of [['Comentario',commentId],['Providencia',taskId],['Processo',caseId]])if(id)await a(p+entity+'/'+id,'DELETE').catch(()=>{});
  writeFileSync(resolve(root,'output/integracao-back4app.json'),JSON.stringify({instante:new Date().toISOString(),origem:origin,testes:results},null,2));
}
console.log('Total:',results.length,'testes aprovados.');
