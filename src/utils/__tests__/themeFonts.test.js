import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest'
import {
  DEFAULT_THEME,
  THEME_FONT_HREF,
  applyThemeFont,
  getSettingsThemeFontHref,
  getThemeFontHref,
  loadSettingsThemeFonts
} from '../themeFonts'

function createFakeDocument() {
  const nodes = new Map()

  const head = {
    appendChild(node) {
      nodes.set(node.id, node)
      return node
    }
  }

  return {
    head,
    getElementById(id) {
      return nodes.get(id) || null
    },
    createElement(tag) {
      const node = {
        tagName: tag,
        id: '',
        rel: '',
        as: '',
        href: '',
        getAttribute(name) {
          return this[name] || null
        },
        setAttribute(name, value) {
          this[name] = value
        }
      }
      return node
    },
    _nodes: nodes
  }
}

describe('themeFonts', () => {
  let fakeDocument

  beforeEach(() => {
    fakeDocument = createFakeDocument()
    vi.stubGlobal('document', fakeDocument)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('maps each theme to a google fonts stylesheet', () => {
    expect(getThemeFontHref('islamic')).toBe(THEME_FONT_HREF.islamic)
    expect(getThemeFontHref('dune')).toBe(THEME_FONT_HREF.dune)
    expect(getThemeFontHref('unknown')).toBe(THEME_FONT_HREF[DEFAULT_THEME])
  })

  it('injects only one stylesheet and updates it on theme change', () => {
    applyThemeFont('islamic')
    applyThemeFont('ottoman')

    const stylesheet = fakeDocument.getElementById('theme-font-stylesheet')
    const preload = fakeDocument.getElementById('theme-font-preload')

    expect(fakeDocument._nodes.size).toBe(2)
    expect(stylesheet.href).toBe(THEME_FONT_HREF.ottoman)
    expect(preload.href).toBe(THEME_FONT_HREF.ottoman)
    expect(preload.rel).toBe('preload')
    expect(preload.as).toBe('style')
  })

  it('loads subsetted settings preview fonts only when requested', () => {
    const href = getSettingsThemeFontHref()

    expect(href).toContain('family=Prata')
    expect(href).toContain('family=Aref+Ruqaa:wght@700')
    expect(href).toContain(
      `text=${encodeURIComponent('ModernDarkIslamicSufiOttomanSeljukAndalusDigitalSSGDune')}`
    )
    expect(fakeDocument.getElementById('theme-font-settings-preview')).toBeNull()

    loadSettingsThemeFonts()
    loadSettingsThemeFonts()

    const preview = fakeDocument.getElementById('theme-font-settings-preview')
    expect(preview.href).toBe(href)
    expect(fakeDocument._nodes.size).toBe(1)
  })
})
