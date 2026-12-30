export function getFetchErrorCopy({ isOffline = false, fallbackFailed = false } = {}) {
  let title = 'Vakitler alınamadı'
  let detail = 'Diyanet vakit servisine şu an ulaşılamıyor.'

  if (isOffline) {
    title = 'Bağlantı yok'
    detail = 'İnternet bağlantınızı kontrol edip tekrar deneyin.'
  } else if (fallbackFailed) {
    detail = 'Yedek kaynaktan da vakitler alınamadı.'
  }

  return { title, detail }
}
