import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  extractFontFileUrls,
  waitForServiceWorkerController,
  warmVisitedAssetCaches
} from '../registerServiceWorker.js'

describe('registerServiceWorker offline asset warming', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('extracts font file urls from Google Fonts css', () => {
    const css = `
      @font-face {
        src: url(https://fonts.gstatic.com/s/orbitron/v31/a.woff2) format('woff2');
      }
      @font-face {
        src: url("https://fonts.gstatic.com/s/cinzel/v23/b.woff2") format("woff2");
      }
    `

    expect(extractFontFileUrls(css)).toEqual([
      'https://fonts.gstatic.com/s/orbitron/v31/a.woff2',
      'https://fonts.gstatic.com/s/cinzel/v23/b.woff2'
    ])
  })

  it('resolves when a controller is already present', async () => {
    const serviceWorker = {
      controller: {},
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }

    await expect(waitForServiceWorkerController(serviceWorker, 1000)).resolves.toBe(true)
    expect(serviceWorker.addEventListener).not.toHaveBeenCalled()
  })

  it('waits for controllerchange before warming assets', async () => {
    const listeners = new Map()
    const serviceWorker = {
      controller: null,
      addEventListener: (type, handler) => {
        listeners.set(type, handler)
      },
      removeEventListener: (type) => {
        listeners.delete(type)
      }
    }

    const waitPromise = waitForServiceWorkerController(serviceWorker, 5000)
    serviceWorker.controller = { active: true }
    listeners.get('controllerchange')()

    await expect(waitPromise).resolves.toBe(true)
  })

  it('cors-warms theme font css and nested font files when a controller exists', async () => {
    const cssHref = 'https://fonts.googleapis.com/css2?family=Orbitron'
    const fontHref = 'https://fonts.gstatic.com/s/orbitron/v31/a.woff2'
    const fetchImpl = vi.fn(async (url) => {
      let response

      if (url === cssHref) {
        response = {
          ok: true,
          type: 'basic',
          clone() {
            return this
          },
          async text() {
            return `src: url(${fontHref});`
          }
        }
      } else {
        response = {
          ok: true,
          type: 'cors',
          clone() {
            return this
          },
          async text() {
            return ''
          }
        }
      }

      return response
    })

    vi.stubGlobal('window', { location: { origin: 'https://iftar.app' } })
    vi.stubGlobal('document', {
      querySelectorAll: () => [{ href: cssHref }]
    })
    vi.stubGlobal('performance', {
      getEntriesByType: () => []
    })

    const warmed = await warmVisitedAssetCaches({
      serviceWorker: { controller: {} },
      fetchImpl
    })

    expect(warmed).toBeGreaterThan(0)
    expect(fetchImpl).toHaveBeenCalledWith(
      cssHref,
      expect.objectContaining({ mode: 'cors', credentials: 'omit' })
    )
    expect(fetchImpl).toHaveBeenCalledWith(
      fontHref,
      expect.objectContaining({ mode: 'cors', credentials: 'omit' })
    )
  })

  it('skips warming when no service worker controller is available', async () => {
    const fetchImpl = vi.fn()

    const warmed = await warmVisitedAssetCaches({
      serviceWorker: { controller: null },
      fetchImpl
    })

    expect(warmed).toBe(0)
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})
