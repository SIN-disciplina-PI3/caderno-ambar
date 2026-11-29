import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
for (const line of readFileSync(resolve(root,'frontend/.env.local'),'utf8').split(/\r?\n/)) {
  const m=line.match(/^([A-Z0-9_]+)=(.*)$/); if(m && !process.env[m[1]]) process.env[m[1]]=m[2].trim();
}
const base=process.env.BACK4APP_SERVER_URL||'https://parseapi.back4app.com';
const master=process.env.BACK4APP_MASTER_KEY;
if(!master || !process.env.BACK4APP_APP_ID) throw new Error('Configure as chaves localmente antes de preparar o banco.');
async function api(path,method='GET',body) {
  const response=await fetch(base+'/'+path,{method,headers:{'Content-Type':'application/json','X-Parse-Application-Id':process.env.BACK4APP_APP_ID,'X-Parse-Master-Key':master},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
  const data=await response.json();
  if(!response.ok) { const error=new Error(`Back4App: operação ${method} ${path.split('?')[0]} recusada (${response.status}, código ${data.code}).`); error.code=data.code;throw error; }
  return data;
}
const ptr=(className,objectId)=>({__type:'Pointer',className,objectId});
const query=o=>encodeURIComponent(JSON.stringify(o));
const fields={
  Processo:{ficha:{type:'Object'},anexosProcesso:{type:'Array'},historico:{type:'String'},numero:{type:'String'},titulo:{type:'String'},status:{type:'String'},descricao:{type:'String'}},
  Providencia:{titulo:{type:'String'},descricao:{type:'String'},status:{type:'String'},prazo:{type:'Date'},processo:{type:'Pointer',targetClass:'Processo'}},
  Categoria:{nome:{type:'String'},descricao:{type:'String'}},
  Responsavel:{nome:{type:'String'},email:{type:'String'},descricao:{type:'String'}},
  Movimentacao:{titulo:{type:'String'},descricao:{type:'String'},data:{type:'Date'},processo:{type:'Pointer',targetClass:'Processo'}},
  Comentario:{texto:{type:'String'},providencia:{type:'Pointer',targetClass:'Providencia'},autor:{type:'Pointer',targetClass:'_User'}},
};
for(const [name,definition] of Object.entries(fields)) {
  const schema={className:name,fields:{...definition,dono:{type:'Pointer',targetClass:'_User'},seedKey:{type:'String'}},classLevelPermissions:{find:{requiresAuthentication:true},get:{requiresAuthentication:true},create:{requiresAuthentication:true},update:{requiresAuthentication:true},delete:{requiresAuthentication:true},addField:{},count:{requiresAuthentication:true}}};
  try {await api('schemas/'+name,'POST',schema);} catch(error) {if(error.code!==103)throw error; await api('schemas/'+name,'PUT',{...(name==='Processo'?{fields:{ficha:definition.ficha,anexosProcesso:definition.anexosProcesso,historico:definition.historico}}:{}),classLevelPermissions:schema.classLevelPermissions});}
  console.log('Schema e permissões:',name);
}
if (process.argv.includes('--somente-schema')) process.exit(0);
const out=resolve(root,'output');mkdirSync(out,{recursive:true});
const accessFile=resolve(out,'acesso-demonstracao.json');
const accounts=existsSync(accessFile)?JSON.parse(readFileSync(accessFile,'utf8')):[
  {email:'equipe.ambar@example.com',senha:randomBytes(18).toString('base64url'),nome:'Equipe de demonstração',empresa:'Escritório de estudos'},
  {email:'visitante.ambar@example.com',senha:randomBytes(18).toString('base64url'),nome:'Visitante de teste',empresa:'Outro escritório'},
];
writeFileSync(accessFile,JSON.stringify(accounts,null,2));
const users=[];
for(const account of accounts) {
  const list=await api('users?where='+query({username:account.email}));
  const user=list.results[0]||await api('users','POST',{username:account.email,password:account.senha,email:account.email,nome:account.nome,empresa:account.empresa});
  users.push(user);
  await api('users/'+user.objectId,'PUT',{ACL:{[user.objectId]:{read:true,write:true}}});
}
const owner=users[0].objectId;
async function seed(name,key,body) {
  const found=await api(`classes/${name}?where=${query({seedKey:key,dono:ptr('_User',owner)})}`);
  if(found.results[0])return found.results[0];
  return api('classes/'+name,'POST',{...body,seedKey:key,dono:ptr('_User',owner),ACL:{[owner]:{read:true,write:true}}});
}
const p1=await seed('Processo','processo-1',{numero:'DEMO-001',titulo:'Revisão de contrato de locação',status:'Em andamento',descricao:'Caso fictício para organizar documentos e acompanhar a revisão.'});
const p2=await seed('Processo','processo-2',{numero:'DEMO-002',titulo:'Organização de documentos trabalhistas',status:'Aguardando revisão',descricao:'Caso fictício de conferência documental para a apresentação.'});
const v1=await seed('Providencia','providencia-1',{titulo:'Conferir documentos recebidos',descricao:'Separar os documentos para a revisão.',status:'pendente',processo:ptr('Processo',p1.objectId),prazo:{__type:'Date',iso:'2026-11-30T15:00:00.000Z'}});
const v2=await seed('Providencia','providencia-2',{titulo:'Preparar resumo para revisão',descricao:'Organizar as observações da equipe.',status:'em_andamento',processo:ptr('Processo',p2.objectId)});
for(const [i,nome] of ['Contratual','Trabalhista'].entries())await seed('Categoria','categoria-'+i,{nome,descricao:'Classificação da carteira acadêmica.'});
for(const [i,nome] of ['Ana de exemplo','Bruno de exemplo'].entries())await seed('Responsavel','responsavel-'+i,{nome,email:`referencia${i}@example.com`,descricao:'Responsável fictício, sem conta de acesso.'});
for(const [i,p] of [p1,p2].entries())await seed('Movimentacao','movimento-'+i,{titulo:'Documentos recebidos',descricao:'Entrada de documentos registrada para conferência.',processo:ptr('Processo',p.objectId),data:{__type:'Date',iso:'2026-11-27T12:00:00.000Z'}});
for(const [i,v] of [v1,v2].entries())await seed('Comentario','comentario-'+i,{texto:'Registro fictício da equipe: revisar os documentos antes da próxima etapa.',providencia:ptr('Providencia',v.objectId),autor:ptr('_User',owner)});
const counts={};
for(const name of Object.keys(fields)){const result=await api('classes/'+name+'?count=1&limit=0');counts[name]=result.count;if(result.count<2)throw new Error('Seed incompleto: '+name);}
writeFileSync(resolve(out,'banco-validacao.json'),JSON.stringify({instante:new Date().toISOString(),classes:counts,usuarios:users.length},null,2));
console.log('Banco criado e validado:',JSON.stringify(counts));
console.log('Duas contas de teste disponíveis no arquivo local output/acesso-demonstracao.json (ignorado pelo Git).');
