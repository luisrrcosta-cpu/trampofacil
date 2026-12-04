const MAX_ORIGINAL = 5 * 1024 * 1024;
export const MAX_FOTO = 262144;

export function dimensoesFoto(bytes, tipo) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 24 || bytes.length > MAX_ORIGINAL) throw new Error('Imagem inválida ou maior que 5 MB.');
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let largura, altura;
  if (tipo === 'image/png' && [137,80,78,71,13,10,26,10].every((b,i)=>bytes[i]===b) && v.getUint32(8)===13 && v.getUint32(12)===0x49484452) {
    largura=v.getUint32(16);altura=v.getUint32(20);
  } else if (tipo === 'image/jpeg' && bytes[0]===255 && bytes[1]===216) {
    let p=2;
    for(let segmentos=0;p+4<=bytes.length && segmentos<2048;segmentos++){
      if(bytes[p++]!==255)break;
      while(p<bytes.length && bytes[p]===255)p++;
      const marcador=bytes[p++];
      if(marcador===0xda || marcador===0xd9 || p+2>bytes.length)break;
      const tamanho=v.getUint16(p);
      if(tamanho<2 || p+tamanho>bytes.length)break;
      if([0xc0,0xc1,0xc2].includes(marcador)){
        if(tamanho<8)break;
        altura=v.getUint16(p+3);largura=v.getUint16(p+5);break;
      }
      p+=tamanho;
    }
  }
  if(!Number.isInteger(largura)||!Number.isInteger(altura)||largura<1||altura<1||largura>4096||altura>4096||largura*altura>16777216)throw new Error('Use uma foto JPEG ou PNG válida, de até 4096 × 4096 pixels.');
  return {largura,altura};
}

// A recodificação não conserva EXIF, nome original, animações ou transparência.
export async function prepararFoto(arquivo,limiteLado=4096) {
  if(!Number.isInteger(limiteLado)||limiteLado<1||limiteLado>4096)throw new Error('Limite de imagem inválido.');
  if(!(arquivo instanceof Blob)||arquivo.size<24||arquivo.size>MAX_ORIGINAL||!['image/jpeg','image/png'].includes(arquivo.type))throw new Error('Escolha uma foto JPEG ou PNG de até 5 MB.');
  const bytes=new Uint8Array(await arquivo.arrayBuffer());const dimensoes=dimensoesFoto(bytes,arquivo.type);
  if(dimensoes.largura>limiteLado||dimensoes.altura>limiteLado)throw new Error('Dimensões da imagem inválidas.');
  const bitmap=await createImageBitmap(arquivo);
  try{
    if(bitmap.width<1||bitmap.height<1||bitmap.width>limiteLado||bitmap.height>limiteLado)throw new Error('Dimensões da imagem inválidas.');
    const escala=Math.min(1,512/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*escala));canvas.height=Math.max(1,Math.round(bitmap.height*escala));
    const contexto=canvas.getContext('2d');if(!contexto)throw new Error('Não foi possível preparar a foto.');
    contexto.fillStyle='#fff';contexto.fillRect(0,0,canvas.width,canvas.height);contexto.drawImage(bitmap,0,0,canvas.width,canvas.height);
    for(const qualidade of [.82,.65,.45]){
      const foto=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',qualidade));
      if(foto?.type==='image/jpeg'&&foto.size>0&&foto.size<=MAX_FOTO)return foto;
    }
    throw new Error('A foto ficou muito grande. Escolha uma imagem menor.');
  } finally{bitmap.close();}
}
