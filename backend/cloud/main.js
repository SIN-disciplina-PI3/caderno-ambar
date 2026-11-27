// Executado no Cloud Code do Back4App, sem segredos embutidos.
// As regras são aplicadas também a chamadas diretas à API Parse.
const protectedClasses = ['Processo','Providencia','Categoria','Responsavel','Movimentacao','Comentario'];
const mutable = ['Processo','Providencia','Comentario'];
for (const className of protectedClasses) {
  Parse.Cloud.beforeSave(className, async request => {
    if (request.master) return;
    const user = request.user;
    if (!user) throw new Parse.Error(209,'Entre para continuar.');
    if (!mutable.includes(className)) throw new Parse.Error(119,'Entidade de referência: somente leitura.');
    const object = request.object;
    const originalOwner = request.original && request.original.get('dono');
    if (request.original && (!originalOwner || originalOwner.id !== user.id)) throw new Parse.Error(119,'Acesso recusado.');
    object.set('dono',user);
    const acl = new Parse.ACL();
    acl.setReadAccess(user.id,true); acl.setWriteAccess(user.id,true);
    object.setACL(acl);
    const required = className==='Processo'?['numero','titulo']:className==='Comentario'?['texto']:['titulo'];
    for(const key of required) if(typeof object.get(key)!=='string'||!object.get(key).trim())throw new Parse.Error(142,'Preencha os campos obrigatórios.');
    for(const key of ['titulo','numero','descricao','texto']) {
      const value = object.get(key);
      if(value!==undefined&&(typeof value!=='string'||value.length>(key==='descricao'||key==='texto'?3000:160)))throw new Parse.Error(142,'Campo inválido.');
    }
    if(className==='Providencia'&&!['pendente','em_andamento','concluida'].includes(object.get('status')))throw new Parse.Error(142,'Situação inválida.');
    if(className==='Processo'&&!['Em andamento','Aguardando revisão','Concluído'].includes(object.get('status')))throw new Parse.Error(142,'Situação inválida.');
    for(const [field,target] of [['processo','Processo'],['providencia','Providencia']]) {
      const link=object.get(field);
      if(link) {
        if(link.className!==target)throw new Parse.Error(142,'Vínculo inválido.');
        const parent=await new Parse.Query(target).get(link.id,{useMasterKey:true});
        if(!parent.get('dono')||parent.get('dono').id!==user.id)throw new Parse.Error(119,'Vínculo não permitido.');
      }
    }
    if(className==='Comentario') {
      if(!object.get('providencia'))throw new Parse.Error(142,'Escolha a providência.');
      object.set('autor',user);
    }
  });
  Parse.Cloud.beforeDelete(className, async request => {
    if(request.master)return;
    if(!request.user||!request.object.get('dono')||request.object.get('dono').id!==request.user.id)throw new Parse.Error(119,'Acesso recusado.');
    if(!mutable.includes(className))throw new Parse.Error(119,'Entidade de referência: somente leitura.');
    const childClass=className==='Processo'?'Providencia':className==='Providencia'?'Comentario':null;
    if(childClass) {
      const q=new Parse.Query(childClass).equalTo(className==='Processo'?'processo':'providencia',request.object);
      if(await q.count({useMasterKey:true}))throw new Parse.Error(142,'Remova ou desvincule os registros relacionados antes de excluir.');
    }
  });
}
Parse.Cloud.define('estadoEntrega',()=>({versao:'entrega-final-2026-11-27',classes:protectedClasses}));
