import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

async function preparar(t){
 const db=new PGlite();t.after(()=>db.close());
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;create table auth.users(id uuid primary key);
 create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
 create function auth.jwt() returns jsonb language sql stable as $$select current_setting('request.jwt.claims',true)::jsonb$$;
 create function auth.uid() returns uuid language sql stable as $$select (auth.jwt()->>'sub')::uuid$$;`);
 for(const nome of ['chamados','historico','transicao','operadores','transicao-autorizada','consulta','criar-chamado','rpc'])
  await db.exec(await readFile(new URL('../supabase/homologacao/central-'+nome+'-candidato.sql',import.meta.url),'utf8'));
 const usuario='11111111-1111-4111-8111-111111111111',sessao='22222222-2222-4222-8222-222222222222';
 const terceiro='33333333-3333-4333-8333-333333333333',sessaoTerceiro='44444444-4444-4444-8444-444444444444';
 await db.query('insert into auth.users values($1),($2)',[usuario,terceiro]);
 await db.query('insert into auth.sessions values($1,$2,null),($3,$4,null)',[sessao,usuario,sessaoTerceiro,terceiro]);
 const claims={sub:usuario,role:'authenticated',is_anonymous:false,session_id:sessao,exp:Math.floor(Date.now()/1000)+3600};
 const entrar=extra=>db.query("select set_config('request.jwt.claims',$1,false)",[JSON.stringify({...claims,...extra})]);
 await entrar({});
 const criar=()=>db.query("select public.central_criar_chamado('eletricista','urgente',' Centro ') id");
 const fila=()=>db.query('select * from public.central_consultar_fila()');
 const transitar=id=>db.query("select public.central_transitar_chamado($1,'novo','aguardando_profissional')",[id]);
 return {db,usuario,sessao,terceiro,sessaoTerceiro,entrar,criar,fila,transitar};
}
test('RPC central exige autorização privada e mantém dados e funções internas inacessíveis',async t=>{
 const {db,usuario,criar,fila,transitar}=await preparar(t);
 assert.equal((await db.query('select count(*)::int n from central_atendimento.operadores')).rows[0].n,0);
 await db.exec('set role authenticated');await assert.rejects(criar(),/Acesso negado/);await assert.rejects(fila(),/Acesso negado/);
 await db.exec('reset role');
 await db.query('insert into central_atendimento.operadores(usuario_id) values($1)',[usuario]);
 await db.exec('set role authenticated');await assert.rejects(criar(),/Acesso negado/);await db.exec('reset role');
 await db.query('update central_atendimento.operadores set ativo=true where usuario_id=$1',[usuario]);
 await db.exec('set role authenticated');
 const id=(await criar()).rows[0].id;
 assert.equal((await fila()).rows[0].bairro,'Centro');
 await transitar(id);assert.equal((await fila()).rows[0].estado,'aguardando_profissional');
 for(const sql of ['select * from central_atendimento.chamados','select * from central_atendimento.operadores',
 'select * from central_atendimento.historico',"select central_atendimento.criar_chamado('eletricista','urgente','Centro')",
 "insert into central_atendimento.operadores(usuario_id,ativo) values('33333333-3333-4333-8333-333333333333',true)"])
  await assert.rejects(db.exec(sql),/permission denied/);
 await assert.rejects(db.query('select * from public.central_consultar_fila($1,$2)',[101,0]),/Paginação inválida/);
 await assert.rejects(transitar(id),/estado divergente/);
 await db.exec('reset role');
 assert.deepEqual((await db.query('select operador_id from central_atendimento.historico')).rows,[{operador_id:usuario}]);
 assert.equal((await db.query('select count(*)::int n from central_atendimento.chamados')).rows[0].n,1);
});
test('RPC central bloqueia sessão inválida, revogada e alheia mesmo para operador ativo',async t=>{
 const {db,usuario,sessao,sessaoTerceiro,entrar,criar,fila,transitar}=await preparar(t);
 await db.query('insert into central_atendimento.operadores(usuario_id,ativo) values($1,true)',[usuario]);
 await db.exec('set role authenticated');const id=(await criar()).rows[0].id;
 for(const extra of [{is_anonymous:true},{role:'service_role'},{exp:0},{exp:null},{session_id:null},{session_id:sessaoTerceiro}]){
  await entrar(extra);for(const fn of [criar,fila,()=>transitar(id)])await assert.rejects(fn(),/Acesso negado/);
 }
 await entrar({});await db.exec('reset role');await db.query('delete from auth.sessions where id=$1',[sessao]);
 await db.exec('set role authenticated');for(const fn of [criar,fila,()=>transitar(id)])await assert.rejects(fn(),/Acesso negado/);
 await db.exec('reset role');
 assert.equal((await db.query('select count(*)::int n from central_atendimento.historico')).rows[0].n,0);
 assert.equal((await db.query('select count(*)::int n from central_atendimento.chamados')).rows[0].n,1);
});
test('RPC central nega anon e service_role; não concede acesso público implícito',async t=>{
 const {db,criar,fila,transitar}=await preparar(t);
 for(const role of ['anon','service_role']){
  await db.exec('set role '+role);
  for(const fn of [criar,fila,()=>transitar('11111111-1111-4111-8111-111111111111')])await assert.rejects(fn(),/permission denied/);
  await db.exec('reset role');
 }
 const funcoes=(await db.query("select proname,prosecdef,proconfig from pg_proc where proname in ('central_criar_chamado','central_consultar_fila','central_transitar_chamado')")).rows;
 assert.equal(funcoes.length,3);assert.ok(funcoes.every(f=>f.prosecdef && f.proconfig.includes('search_path=""')));
});
