/**
 * foto.js — preparar uma foto de perfil no próprio navegador: corta ao centro, reduz e comprime.
 * Nada sai do dispositivo antes disto. O plano Spark não tem armazenamento de ficheiros, por isso a foto
 * fica no documento do perfil (ou do convite) como imagem pequena; o documento tem um limite de 1 MB.
 */
export const FOTO_MAXIMO = 180 * 1024;

export function encolherFoto(file, lado = 480) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const l = Math.min(img.width, img.height);
      const tela = document.createElement("canvas");
      tela.width = tela.height = lado;
      tela.getContext("2d").drawImage(img, (img.width - l) / 2, (img.height - l) / 2, l, l, 0, 0, lado, lado);
      let fora = tela.toDataURL("image/jpeg", 0.82);
      if (fora.length > FOTO_MAXIMO) fora = tela.toDataURL("image/jpeg", 0.68);
      if (fora.length > FOTO_MAXIMO) fora = tela.toDataURL("image/jpeg", 0.55);
      resolve(fora);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("imagem")); };
    img.src = url;
  });
}
