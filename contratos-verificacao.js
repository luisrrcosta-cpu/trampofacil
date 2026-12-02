(function (scope) {
  const sha256 = /^[0-9a-f]{64}$/;
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,'0')).join('');
  async function hash(text) {
    if (typeof text !== 'string') throw new Error('Conteúdo ausente.');
    return hex(await scope.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
  }
  async function verificarArquivoContrato(arquivo) {
    const falhas = [];
    if (!arquivo || arquivo.formato !== 'trampofacil.verificacao-contrato.v1' ||
        !arquivo.contrato || typeof arquivo.contrato !== 'object') {
      return {valido:false, falhas:['Formato de arquivo não reconhecido.']};
    }
    const c=arquivo.contrato, m=c.minuta;
    if (typeof c.solicitacao_id!=='string'||!uuid.test(c.solicitacao_id)||
        typeof c.versao_id!=='string'||!uuid.test(c.versao_id)||
        !Number.isSafeInteger(c.revisao)||c.revisao<1) falhas.push('Identificadores da revisão inválidos.');
    if (typeof c.conteudo_serializado!=='string'||c.conteudo_serializado.length>131072||
        typeof c.hash_snapshot_sha256!=='string'||!sha256.test(c.hash_snapshot_sha256)) {
      falhas.push('Snapshot ou hash do snapshot inválido.');
    } else {
      try {
        const snapshot=JSON.parse(c.conteudo_serializado);
        if (!snapshot||typeof snapshot!=='object'||Array.isArray(snapshot)||
            snapshot.solicitacao_id!==c.solicitacao_id||
            typeof m!=='object'||snapshot.versao_minuta!==m.versao) {
          falhas.push('Os dados da revisão não correspondem aos metadados do arquivo.');
        }
        if (await hash(c.conteudo_serializado)!==c.hash_snapshot_sha256) falhas.push('Hash do snapshot não confere.');
      } catch { falhas.push('Snapshot inválido ou impossível de verificar.'); }
    }
    if (!m||typeof m.versao!=='string'||typeof m.texto_integral!=='string'||
        m.texto_integral.length>65536||typeof m.hash_sha256!=='string'||!sha256.test(m.hash_sha256)) {
      falhas.push('Minuta ou hash da minuta inválido.');
    } else if (await hash(m.texto_integral)!==m.hash_sha256) {
      falhas.push('Hash da minuta não confere.');
    }
    if (!Array.isArray(c.aceites)||c.aceites.length>2) falhas.push('Lista de aceites inválida.');
    else {
      const papeis=new Set();
      let snapshot=null;
      try { snapshot=JSON.parse(c.conteudo_serializado); } catch {}
      for (const a of c.aceites) {
        if (!a||!['cliente','profissional'].includes(a.papel)||papeis.has(a.papel)||
            typeof a.usuario_id!=='string'||!uuid.test(a.usuario_id)||
            a.hash_exibido!==c.hash_snapshot_sha256||a.declaracao_confirmada!==true||
            typeof a.criado_em!=='string'||!Number.isFinite(Date.parse(a.criado_em))) {
          falhas.push('Um registro de aceite não corresponde à revisão exibida.');
          break;
        }
        const ator=a.papel==='cliente'?snapshot?.cliente_usuario_id:snapshot?.profissional_usuario_id;
        if (a.usuario_id.toLowerCase()!==String(ator||'').toLowerCase()) {
          falhas.push('O usuário de um aceite não corresponde ao papel registrado.');
          break;
        }
        papeis.add(a.papel);
      }
    }
    return {valido:falhas.length===0, falhas:falhas.length?falhas:['Hashes do snapshot e da minuta conferem. Os dados de aceite não têm prova criptográfica independente neste arquivo; a verificação não comprova origem, autenticidade ou validade jurídica.']};
  }
  scope.verificarArquivoContrato=verificarArquivoContrato;
})(globalThis);
