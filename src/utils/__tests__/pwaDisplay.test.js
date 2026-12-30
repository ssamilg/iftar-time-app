import { describe, expect, it } from 'vitest'
import {
  STANDALONE_CITY_READY_KEY,
  isStandaloneDisplay,
  markStandaloneCityReady,
  shouldPromptStandaloneCity,
  shouldRegisterServiceWorker
} from '../pwaDisplay.js'

describe('pwaDisplay', () => {
  it('detects standalone display modes', () => {
    expect(isStandaloneDisplay(true, false)).toBe(true)
    expect(isStandaloneDisplay(false, true)).toBe(true)
    expect(isStandaloneDisplay(false, false)).toBe(false)
  })

  it('forces city picker only on first standalone launch', () => {
    const storage = {
      data: {},
      getItem(key) {
        return this.data[key] ?? null
      },
      setItem(key, value) {
        this.data[key] = String(value)
      }
    }

    expect(shouldPromptStandaloneCity(storage, true)).toBe(true)
    expect(shouldPromptStandaloneCity(storage, false)).toBe(false)

    storage.setItem(STANDALONE_CITY_READY_KEY, '1')
    expect(shouldPromptStandaloneCity(storage, true)).toBe(false)
  })

  it('marks standalone city ready only while standalone', () => {
    const storage = {
      data: {},
      getItem(key) {
        return this.data[key] ?? null
      },
      setItem(key, value) {
        this.data[key] = String(value)
      }
    }

    markStandaloneCityReady(storage, false)
    expect(storage.getItem(STANDALONE_CITY_READY_KEY)).toBe(null)

    markStandaloneCityReady(storage, true)
    expect(storage.getItem(STANDALONE_CITY_READY_KEY)).toBe('1')
  })

  it('registers the service worker only on iftar.app', () => {
    expect(shouldRegisterServiceWorker('iftar.app')).toBe(true)
    expect(shouldRegisterServiceWorker('www.iftar.app')).toBe(false)
    expect(shouldRegisterServiceWorker('deploy-preview-30--iftartime.netlify.app')).toBe(false)
    expect(shouldRegisterServiceWorker('localhost')).toBe(false)
  })
})
