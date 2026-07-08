// ============================================================
//  IMAGE — redimensiona imagens escolhidas pelo usuário antes de
//  salvar no localStorage (que tem limite ~5MB). Gera um data URL
//  JPEG compacto a partir de um <input type="file">.
// ============================================================

export function fileToResizedDataUrl(file, maxW, maxH, quality = 0.85) {
  return new Promise((resolve, reject) => {
    if (!file) { reject(new Error('Nenhum arquivo')); return }

    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Imagem inválida'))
      img.onload = () => {
        let { width, height } = img
        const ratio = Math.min(maxW / width, maxH / height, 1)
        width = Math.max(1, Math.round(width * ratio))
        height = Math.max(1, Math.round(height * ratio))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)

        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
