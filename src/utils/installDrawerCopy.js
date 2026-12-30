import { INSTALL_VARIANTS } from './pwaInstall.js'

const SHARED_TAIL = [
  { icon: 'bi-plus-square', text: 'Ana Ekrana Ekle’yi seçin' },
  { icon: 'bi-check-lg', text: 'Ekle’ye dokunun' }
]

export function getInstallDrawerContent(variant = INSTALL_VARIANTS.SAFARI_CURRENT) {
  let title = 'Ana ekrana ekle'
  let intro = 'Şu adımları izleyin:'
  let steps = []

  if (variant === INSTALL_VARIANTS.IN_APP) {
    title = 'Safari’de açın'
    intro =
      'Bu tarayıcıdan Ana Ekrana Ekle kullanılamıyor. Bağlantıyı Safari’de açıp oradan ekleyin.'
    steps = [
      { icon: 'bi-box-arrow-up-right', text: 'Menüden “Safari’de Aç”ı seçin' },
      { icon: 'bi-share', text: 'Safari’de Paylaş’a dokunun' },
      ...SHARED_TAIL
    ]
  } else if (variant === INSTALL_VARIANTS.SAFARI_CURRENT) {
    intro = 'Safari’de şu adımları izleyin:'
    steps = [
      {
        icon: 'bi-three-dots',
        text: 'Adres çubuğundaki ··· / sayfa menüsüne dokunun'
      },
      { icon: 'bi-share', text: 'Paylaş’ı seçin' },
      ...SHARED_TAIL
    ]
  } else if (variant === INSTALL_VARIANTS.SAFARI_LEGACY) {
    intro = 'Safari’de şu adımları izleyin:'
    steps = [{ icon: 'bi-share', text: 'Alttaki Paylaş düğmesine dokunun' }, ...SHARED_TAIL]
  } else if (variant === INSTALL_VARIANTS.CHROME) {
    intro = 'Chrome’da şu adımları izleyin:'
    steps = [{ icon: 'bi-share', text: 'Adres çubuğundaki Paylaş’a dokunun' }, ...SHARED_TAIL]
  } else if (variant === INSTALL_VARIANTS.EDGE) {
    intro = 'Edge’de şu adımları izleyin:'
    steps = [
      { icon: 'bi-three-dots', text: 'Alttaki ··· menüsüne dokunun' },
      { icon: 'bi-share', text: 'Paylaş’ı seçin' },
      ...SHARED_TAIL
    ]
  } else if (variant === INSTALL_VARIANTS.FIREFOX) {
    intro = 'Firefox’ta şu adımları izleyin:'
    steps = [
      { icon: 'bi-list', text: 'Menüye (☰) dokunun' },
      { icon: 'bi-share', text: 'Paylaş’ı seçin' },
      ...SHARED_TAIL
    ]
  } else {
    intro = 'Tarayıcınızda şu adımları izleyin:'
    steps = [
      { icon: 'bi-list', text: 'Menüyü açın' },
      { icon: 'bi-share', text: 'Paylaş’ı seçin' },
      ...SHARED_TAIL
    ]
  }

  return { title, intro, steps }
}
