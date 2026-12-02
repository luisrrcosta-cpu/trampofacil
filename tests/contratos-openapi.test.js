import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const migration=await readFile(new URL('../supabase/migrations/20261202000911_20261202000752_contratos_eletronicos_api_homologacao.sql',import.meta.url),'utf8');
const catalogMigration=await readFile(new URL('../supabase/migrations/20261202001012_catalogo_minutas_contrato_homologacao.sql',import.meta.url),'utf8');

const spec=JSON.parse(await readFile(new URL('../docs/API-CONTRATOS-ELETRONICOS.openapi.json',import.meta.url),'utf8'));

test('OpenAPI documenta os quatro RPCs autenticados e idempotentes sem declarar assinatura',()=>{
  assert.equal(spec.openapi,'3.1.0');
  assert.deepEqual(Object.keys(spec.paths).sort(),[
    '/rest/v1/rpc/aceitar_contrato_rascunho',
    '/rest/v1/rpc/consultar_contratos_rascunho',
    '/rest/v1/rpc/criar_contrato_rascunho',
    '/rest/v1/rpc/listar_minutas_contrato_rascunho',
  ]);
  const operationIds={
    '/rest/v1/rpc/listar_minutas_contrato_rascunho':'listarMinutasContratoRascunho',
    '/rest/v1/rpc/criar_contrato_rascunho':'criarContratoRascunho',
    '/rest/v1/rpc/consultar_contratos_rascunho':'consultarContratosRascunho',
    '/rest/v1/rpc/aceitar_contrato_rascunho':'aceitarContratoRascunho',
  };
  assert.deepEqual(spec.security,[{SupabaseApiKey:[],SupabaseUserToken:[]}]);
  for(const [path,item] of Object.entries(spec.paths)){
    assert.deepEqual(Object.keys(item),['post'],path);
    assert.equal(item.post.operationId,operationIds[path],path);
    assert.ok(item.post.requestBody,path);
    assert.ok(item.post.responses['200'],path);
    assert.ok(item.post.responses.default,path);
    assert.deepEqual(item.post.security,undefined);
  }
  assert.match(spec.info.description,/não declara assinatura eletrônica avançada/);
  assert.match(spec.paths['/rest/v1/rpc/criar_contrato_rascunho'].post.description,/não é assinatura/);
});

test('OpenAPI references all components and describes the confirmed acceptance and idempotency inputs',()=>{
  const text=JSON.stringify(spec);
  const refs=[...text.matchAll(/"#\/components\/(schemas|responses|requestBodies|securitySchemes)\/([^"]+)"/g)];
  for(const [,section,name] of refs)assert.ok(spec.components[section][name],`referência ausente: ${section}/${name}`);
  const requestSchema=name=>spec.components.requestBodies[name].content['application/json'].schema;
  assert.deepEqual(requestSchema('ListarMinutasRequest').required,['p_solicitacao_id']);
  assert.deepEqual(requestSchema('CriarContratoRequest').required,['p_operacao_id','p_snapshot']);
  const createdResult=spec.paths['/rest/v1/rpc/criar_contrato_rascunho'].post.responses['200'].content['application/json'].schema;
  const queriedResult=spec.paths['/rest/v1/rpc/consultar_contratos_rascunho'].post.responses['200'].content['application/json'].schema;
  const acceptedResult=spec.paths['/rest/v1/rpc/aceitar_contrato_rascunho'].post.responses['200'].content['application/json'].schema;
  const listedResult=spec.paths['/rest/v1/rpc/listar_minutas_contrato_rascunho'].post.responses['200'].content['application/json'].schema;
  assert.equal(createdResult.$ref,'#/components/schemas/CriarContratoResult');
  assert.equal(queriedResult.$ref,'#/components/schemas/ConsultarContratosResult');
  assert.equal(acceptedResult.$ref,'#/components/schemas/AceitarContratoResult');
  assert.equal(listedResult.$ref,'#/components/schemas/MinutasResult');
  assert.equal(spec.components.schemas.ConsultarContratosResult.properties.contratos.items.$ref,'#/components/schemas/VersaoConsultada');
  const accept=spec.components.requestBodies.AceitarContratoRequest.content['application/json'].schema;
  assert.deepEqual(accept.required,['p_operacao_id','p_versao_id','p_hash_exibido','p_declaracao_confirmada']);
  const query=spec.components.requestBodies.ConsultarContratosRequest.content['application/json'].schema;
  assert.deepEqual(query.required,['p_solicitacao_id'],'os demais argumentos possuem defaults SQL');
  assert.equal(query.properties.p_limite.default,50);

  assert.equal(accept.properties.p_declaracao_confirmada.const,true);
  assert.equal(spec.components.schemas.CriarContratoResult.properties.repetido.type,'boolean');
  assert.equal(spec.components.schemas.AceitarContratoResult.properties.repetido.type,'boolean');
  const aceiteRegistrado=spec.components.schemas.Aceite.properties;
  const aceiteConsultado=spec.components.schemas.AceiteConsulta.properties;
  assert.deepEqual(Object.keys(aceiteConsultado),['usuario_id','papel','hash_exibido','declaracao_confirmada','criado_em']);
  assert.ok(aceiteRegistrado.id && aceiteRegistrado.versao_id);
  assert.equal(aceiteConsultado.id,undefined);
  assert.equal(aceiteConsultado.versao_id,undefined);
  assert.equal(spec.components.schemas.VersaoConsultada.properties.aceites.items.$ref,'#/components/schemas/AceiteConsulta');

});

test('esquemas OpenAPI correspondem às chaves emitidas pelas RPCs SQL',()=>{
  const trecho=(inicio,fim,fonte=migration)=>{
    const a=fonte.indexOf(inicio),b=fonte.indexOf(fim,a);
    assert.ok(a>=0&&b>a,`trecho SQL ausente: ${inicio}`);
    return fonte.slice(a,b);
  };
  const chaves=(objeto,sql,nome)=>{
    for(const chave of Object.keys(objeto))
      assert.ok(sql.includes("'" + chave + "',"),nome + ': campo ' + chave + ' ausente no SQL');
  };
  const criar=trecho('create function private.api_criar_contrato_rascunho','create function private.api_consultar_contratos_rascunho');
  const consulta=trecho('create function private.api_consultar_contratos_rascunho','create function private.api_aceitar_contrato_rascunho');
  const aceite=trecho('create function private.api_aceitar_contrato_rascunho','-- Exponha apenas wrappers invoker');
  const lista=trecho('create function private.api_listar_minutas_contrato_rascunho','create function public.listar_minutas_contrato_rascunho',catalogMigration);
  const snapshotSchema=spec.components.schemas.RascunhoSnapshot;
  const trigger=trecho('create function private.registrar_versao_rascunho()','create trigger registrar_versao_rascunho');
  const arrayStart=trigger.indexOf('array['),arrayEnd=trigger.indexOf(']',arrayStart);
  assert.ok(arrayStart>=0&&arrayEnd>arrayStart,'gatilho SQL declara campos obrigatórios do snapshot');
  const camposObrigatoriosSQL=[...trigger.slice(arrayStart,arrayEnd).matchAll(/'([^']+)'/g)].map(x=>x[1]);
  assert.deepEqual(snapshotSchema.required,camposObrigatoriosSQL);
  assert.equal(snapshotSchema.required.length,13);
  assert.ok(trigger.includes('jsonb_object_keys(dados))<>13'));

  const versaoStart=migration.indexOf('create table private.versoes_rascunho_contrato');
  const versaoEnd=migration.indexOf(');',versaoStart)+2;
  assert.ok(versaoStart>=0&&versaoEnd>versaoStart,'tabela de versões encontrada');
  const alteracoesVersao=migration.split('alter table private.versoes_rascunho_contrato').slice(1).map(x=>x.slice(0,x.indexOf(';'))).join(' ');
  const ddlVersao=migration.slice(versaoStart,versaoEnd)+' '+alteracoesVersao;
  for(const coluna of Object.keys(spec.components.schemas.VersaoCriada.properties))
    assert.ok(ddlVersao.includes(coluna),'coluna '+coluna+' ausente na resposta de criação');
  const versoes=spec.components.schemas.VersaoConsultada.properties;
  const aceitesConsultados=spec.components.schemas.AceiteConsulta.properties;
  const aceitesRegistrados=spec.components.schemas.Aceite.properties;
  const minutas=spec.components.schemas.Minuta.properties;
  chaves(spec.components.schemas.CriarContratoResult.properties,criar,'resposta de criação');
  chaves(spec.components.schemas.ConsultarContratosResult.properties,consulta,'resposta de consulta');
  chaves(spec.components.schemas.AceitarContratoResult.properties,aceite,'resposta de aceite');
  chaves(spec.components.schemas.MinutasResult.properties,lista,'resposta de catálogo');
  chaves(versoes,consulta,'consulta');
  chaves(aceitesConsultados,consulta,'aceites no histórico');
  chaves(aceitesRegistrados,aceite,'registro de aceite');
  chaves(minutas,lista,'catálogo de minutas');
});
