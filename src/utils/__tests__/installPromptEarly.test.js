import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  __resetInstallPromptEarlyForTests,
  captureInstallPromptEarly,
  getInstallPromptSnapshot,
  isChromiumInstallCandidate,
  subscribeInstallPrompt
} from '../installPromptEarly.js'

describe('installPromptEarly', () => {
  afterEach(() => {
    __resetInstallPromptEarlyForTests()
    vi.useRealTimers()
  })

  it('detects Chromium install candidates', () => {
    expect(
      isChromiumInstallCandidate(
        'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
      )
    ).toBe(true)

    expect(
      isChromiumInstallCandidate(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
      )
    ).toBe(false)
  })

  it('awaits BIP only briefly on Chromium', () => {
    vi.useFakeTimers()
    const listeners = {}
    const addEventListener = (type, handler) => {
      listeners[type] = handler
    }

    captureInstallPromptEarly({
      addEventListener,
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      bipWaitMs: 1000
    })

    expect(getInstallPromptSnapshot().awaitingBip).toBe(true)

    const snapshots = []
    subscribeInstallPrompt((snapshot) => snapshots.push(snapshot))

    vi.advanceTimersByTime(1000)
    expect(getInstallPromptSnapshot().awaitingBip).toBe(false)
    expect(snapshots.at(-1).awaitingBip).toBe(false)
  })

  it('stores beforeinstallprompt as soon as it fires', () => {
    const listeners = {}
    const addEventListener = (type, handler) => {
      listeners[type] = handler
    }

    captureInstallPromptEarly({
      addEventListener,
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      bipWaitMs: 5000
    })

    listeners.beforeinstallprompt({
      preventDefault() {}
    })

    expect(getInstallPromptSnapshot()).toMatchObject({
      canPrompt: true,
      awaitingBip: false
    })
  })
})
