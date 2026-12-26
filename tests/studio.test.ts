import { describe, expect, it } from 'vitest'
import { AntiRepeatDeck, collectMultilingualTokens, isLightHex } from '../src/canvas/textPortraitEngine'
import { DEFAULT_PORTRAIT_STATE } from '../src/data/defaults'
import { MULTILINGUAL_SCRIPTS, PHRASE_PACKS, autoTranslateOffline } from '../src/data/multilingual'
import { COPY } from '../src/i18n'
import { parseAspectRatio } from '../src/types'
import { escapeHtml } from '../src/utils/export'
import { decodeDesignConfig, encodeDesignConfig } from '../src/utils/presetQr'

describe('Multilingual phrase packs & offline translator', () => {
  it('provides all 36 languages for every built-in phrase pack', () => {
    expect(MULTILINGUAL_SCRIPTS.length).toBe(36)
    expect(DEFAULT_PORTRAIT_STATE.enabledLangs.length).toBe(36)
    for (const pack of PHRASE_PACKS) {
      for (const lang of MULTILINGUAL_SCRIPTS) {
        expect(pack.translations[lang.code]?.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('auto-fills exact phrase packs and glossary words offline', () => {
    const loveRes = autoTranslateOffline('I love you!')
    expect(loveRes.matched).toBe('pack')
    expect(loveRes.translations.hi).toBe('मैं तुमसे प्यार करता हूँ')
    expect(loveRes.translations.ur).toBe('میں تم سے محبت کرتا ہوں')
    expect(loveRes.translations.gu).toBe('હું તને પ્રેમ કરું છું')
    expect(loveRes.translations.fa).toBe('دوستت دارم')
    expect(loveRes.translations.ja).toBe('愛してる')

    const wordRes = autoTranslateOffline('Heart')
    expect(wordRes.matched).toBe('glossary')
    expect(wordRes.translations.fr).toBe('Cœur')
    expect(wordRes.translations.el).toBe('Καρδιά')
  })

  it('never fakes translations for arbitrary custom phrases', () => {
    const customRes = autoTranslateOffline('Meet me by the blue gate at dusk')
    expect(customRes.matched).toBe('custom')
    expect(customRes.translations.en).toBe('Meet me by the blue gate at dusk')
    expect(customRes.translations.fr).toBe('')
  })
})

describe('Text portrait engine & anti-repeat scheduler', () => {
  it('collects all 36 multilingual tokens with proper RTL direction for Urdu, Arabic, Persian & Hebrew', () => {
    const tokens = collectMultilingualTokens(DEFAULT_PORTRAIT_STATE)
    for (const rtlCode of ['ur', 'ar', 'fa', 'he']) {
      expect(tokens.find(t => t.langCode === rtlCode)?.dir).toBe('rtl')
    }
    expect(tokens.length).toBe(36)
  })

  it('cycles through all active languages without consecutive duplicates or stacked row repeats', () => {
    const tokens = collectMultilingualTokens(DEFAULT_PORTRAIT_STATE)
    const deck = new AntiRepeatDeck(tokens)
    let prev = ''
    const seenFirstCycle = new Set<string>()
    for (let i = 0; i < tokens.length; i++) {
      const picked = deck.next(prev ? [prev] : [])
      expect(picked.langCode).not.toBe(prev)
      seenFirstCycle.add(picked.langCode)
      prev = picked.langCode
    }
    expect(seenFirstCycle.size).toBe(tokens.length)
  })

  it('parses standard & custom ratios safely', () => {
    expect(parseAspectRatio({ ratio: '4:5', customRatioW: 4, customRatioH: 5 })).toEqual([4, 5])
    expect(parseAspectRatio({ ratio: 'custom', customRatioW: 7, customRatioH: 10 })).toEqual([7, 10])
    expect(parseAspectRatio({ ratio: 'custom', customRatioW: 99, customRatioH: 0 })).toEqual([30, 5])
  })

  it('detects light vs dark background colors and keeps 0% underlay default', () => {
    expect(isLightHex('#0d0c0b')).toBe(false)
    expect(isLightHex('#f6f2ed')).toBe(true)
    expect(DEFAULT_PORTRAIT_STATE.underlayOpacity).toBe(0)
    expect(DEFAULT_PORTRAIT_STATE.mixMode).toBe('diverse')
  })
})

describe('Privacy-safe QR preset & security', () => {
  it('round-trips visual recipe without ever encoding private phrases or photos', () => {
    const secret = 'TOP_SECRET_CONFESSION_999'
    const state = {
      ...DEFAULT_PORTRAIT_STATE,
      mode: 'contour-sharp' as const,
      mixMode: 'diverse' as const,
      phraseInput: secret,
      customLines: secret,
      fontSize: 12,
      edgeBoost: 70,
      flowAngle: -8,
      ratio: 'custom',
      customRatioW: 5,
      customRatioH: 7,
    }
    const encoded = encodeDesignConfig(state)
    expect(encoded).not.toContain(secret)

    const decoded = decodeDesignConfig(`#preset=${encoded}`)
    expect(decoded?.mode).toBe('contour-sharp')
    expect(decoded?.mixMode).toBe('diverse')
    expect(decoded?.fontSize).toBe(12)
    expect(decoded?.ratio).toBe('custom')
    expect(decoded && 'translations' in decoded).toBe(false)
    expect(decoded && 'phraseInput' in decoded).toBe(false)
  })

  it('escapes HTML characters and maintains EN/HI key parity', () => {
    expect(escapeHtml(`<img src=x onerror="1&2">`)).toBe('&lt;img src=x onerror=&quot;1&amp;2&quot;&gt;')
    expect(Object.keys(COPY.hi).sort()).toEqual(Object.keys(COPY.en).sort())
  })
})
