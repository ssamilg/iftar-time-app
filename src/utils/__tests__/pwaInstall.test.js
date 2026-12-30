import { describe, expect, it } from 'vitest'
import {
  INSTALL_VARIANTS,
  getIosInstallVariant,
  getInstallAriaLabel,
  getSafariMajorVersion,
  isIosDevice,
  resolveInstallUiState
} from '../pwaInstall.js'
import { getInstallDrawerContent } from '../installDrawerCopy.js'

describe('pwaInstall', () => {
  it('detects iOS devices including iPadOS', () => {
    expect(isIosDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'iPhone', 5)).toBe(
      true
    )
    expect(isIosDevice('Mozilla/5.0', 'MacIntel', 5)).toBe(true)
    expect(isIosDevice('Mozilla/5.0 (Windows NT 10.0)', 'Win32', 0)).toBe(false)
  })

  it('uses Version/ for Safari major version (iOS 26 freezes OS at 18_x)', () => {
    expect(
      getSafariMajorVersion(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
      )
    ).toBe(26)

    expect(
      getSafariMajorVersion(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
      )
    ).toBe(18)
  })

  it('maps browser-specific iOS install variants', () => {
    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.SAFARI_CURRENT)

    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.SAFARI_LEGACY)

    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 16_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.3 Mobile/15E148 Safari/604.1',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.SAFARI_LEGACY)

    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.0.0 Mobile/15E148 Safari/604.1',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.CHROME)

    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.FIREFOX)

    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/120.0 Mobile/15E148 Safari/605.1.15',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.EDGE)

    expect(
      getIosInstallVariant(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Instagram 300.0.0.0.0',
        'iPhone',
        5
      )
    ).toBe(INSTALL_VARIANTS.IN_APP)
  })

  it('reserves a slot only while awaiting a late Chromium install prompt', () => {
    expect(
      resolveInstallUiState({
        standalone: false,
        iosVariant: null,
        canPromptAndroid: false,
        forceIosDemo: false,
        awaitingBip: false
      })
    ).toEqual({
      mode: 'hidden',
      showButton: false,
      reserveSlot: false,
      ariaLabel: 'Ana ekrana ekle'
    })

    expect(
      resolveInstallUiState({
        standalone: false,
        iosVariant: null,
        canPromptAndroid: false,
        forceIosDemo: false,
        awaitingBip: true
      })
    ).toEqual({
      mode: 'hidden',
      showButton: false,
      reserveSlot: true,
      ariaLabel: 'Ana ekrana ekle'
    })

    expect(
      resolveInstallUiState({
        standalone: false,
        iosVariant: INSTALL_VARIANTS.CHROME,
        canPromptAndroid: false,
        forceIosDemo: false
      }).showButton
    ).toBe(true)

    expect(
      resolveInstallUiState({
        standalone: false,
        iosVariant: null,
        canPromptAndroid: true,
        forceIosDemo: false
      })
    ).toMatchObject({
      mode: 'android',
      showButton: true,
      reserveSlot: false,
      ariaLabel: 'Uygulamayı yükle'
    })

    expect(
      resolveInstallUiState({
        standalone: true,
        iosVariant: INSTALL_VARIANTS.SAFARI_CURRENT,
        canPromptAndroid: false,
        forceIosDemo: true
      })
    ).toEqual({
      mode: 'hidden',
      showButton: false,
      reserveSlot: false,
      ariaLabel: 'Ana ekrana ekle'
    })
  })

  it('uses distinct aria labels per install mode', () => {
    expect(getInstallAriaLabel('android')).toBe('Uygulamayı yükle')
    expect(getInstallAriaLabel('ios')).toBe('Ana ekrana ekle')
  })

  it('returns Turkish drawer copy with the iOS share glyph', () => {
    const safari = getInstallDrawerContent(INSTALL_VARIANTS.SAFARI_CURRENT)
    expect(safari.title).toBe('Ana ekrana ekle')
    expect(safari.steps.some((step) => step.icon === 'bi-box-arrow-up')).toBe(true)
    expect(safari.steps.some((step) => step.text.includes('Paylaş'))).toBe(true)
    expect(safari.steps.some((step) => step.text.includes('Ana Ekrana Ekle'))).toBe(true)

    const inApp = getInstallDrawerContent(INSTALL_VARIANTS.IN_APP)
    expect(inApp.title).toContain('Safari')
    expect(inApp.intro).toContain('Safari')
  })
})
