// Prepara a foto antes de enviar: recorta quadrado (centro) e reduz para 320x320 JPEG (~30 KB).
// Assim ninguém sobe uma foto de 8 MB do celular.
export async function prepararFoto(arquivo) {
  if (!arquivo?.type?.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  if (arquivo.size > 20 * 1024 * 1024) throw new Error('A imagem é grande demais (máx. 20 MB).');
  let img;
  try {
    img = await createImageBitmap(arquivo);
  } catch {
    throw new Error('Não consegui abrir essa imagem. Tente um JPG ou PNG.');
  }
  const lado = Math.min(img.width, img.height);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 320;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0e17'; // PNG transparente vira fundo escuro
  ctx.fillRect(0, 0, 320, 320);
  ctx.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 320, 320);
  img.close?.();
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/jpeg', 0.85));
  if (!blob) throw new Error('Não consegui preparar a imagem.');
  return blob;
}

export const blobParaDataUrl = (blob) =>
  new Promise((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = erro;
    r.readAsDataURL(blob);
  });
