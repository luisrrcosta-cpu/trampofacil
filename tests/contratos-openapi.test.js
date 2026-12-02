import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const spec=JSON.parse(await readFile(new URL('../docs/API-CONTRATOS-ELETRONICOS.openapi.json',import.meta.url),'utf8'));

test('OpenAPI documenta os quatro RPCs autenticados e idempotentes sem declarar assinatura',()=>{
  assert.equal(spec.openapi,'3.1.0');
  assert.equal(Object.keys(spec.paths).length,4);
  assert.deepEqual(spec.security,[{SupabaseApiKey:[],SupabaseUserToken:[]}]);
  for(const [path,item] of Object.entries(spec.paths)){
    assert.deepEqual(Object.keys(item),['post'],path);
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
