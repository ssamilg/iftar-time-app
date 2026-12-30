import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPreviewDemoMode, isPreviewDemoEnabled } from '../previewDemo.js'

describe('previewDemo', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('is inert in production builds without the debug flag', () => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_ENABLE_DEBUG_FLAGS', '')

    expect(isPreviewDemoEnabled()).toBe(false)
    expect(getPreviewDemoMode('?demo=error')).toBe(null)
    expect(getPreviewDemoMode('?demo=fallback')).toBe(null)
    expect(getPreviewDemoMode('?demo=retrying')).toBe(null)
    expect(getPreviewDemoMode('?demo=offline')).toBe(null)
    expect(getPreviewDemoMode('?demo=ios')).toBe(null)
  })

  it('reads demo modes when debug flags are enabled', () => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_ENABLE_DEBUG_FLAGS', 'true')

    expect(getPreviewDemoMode('?demo=error')).toBe('error')
    expect(getPreviewDemoMode('?demo=fallback')).toBe('fallback')
    expect(getPreviewDemoMode('?demo=retrying')).toBe('retrying')
    expect(getPreviewDemoMode('?demo=offline')).toBe('offline')
    expect(getPreviewDemoMode('?demo=ios')).toBe('ios')
    expect(getPreviewDemoMode('?demo=other')).toBe(null)
  })
})
