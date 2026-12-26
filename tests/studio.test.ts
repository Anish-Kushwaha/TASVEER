import { describe, expect, it } from 'vitest'
import { AntiRepeatDeck, collectMultilingualTokens, isLightHex } from '../src/canvas/textPortraitEngine'
import { DEFAULT_PORTRAIT_STATE } from '../src/data/defaults'
import { MULTILINGUAL_SCRIPTS, PHRASE_PACKS, autoTranslateOffline } from '../src/data/multilingual'
import { COPY } from '../src/i18n'
import { parseAspectRatio } from '../src/types'
import { escapeHtml } from '../src/utils/export'
import { decodeDesignConfig, encodeDesignConfig } from '../src/utils/presetQr'

describe('102-language offline library & translator', () => {
  it('contains 102 unique authentic languages enabled by default', () => {
    expect(MULTILINGUAL_SCRIPTS.length).toBe(102)
    expect(new Set(MULTILINGUAL_SCRIPTS.map(l => l.code)).size).toBe(102)
    expect(DEFAULT_PORTRAIT_STATE.enabledLangs.length).toBe(102)
  })

  it('populates all 102 languages cleanly for flagship packs ("I love you" & "Thank you")', () => {
    for (const id of ['love', 'thankyou']) {
      const pack = PHRASE_PACKS.find(p => p.id === id)
      expect(pack).toBeDefined()
      for (const lang of MULTILINGUAL_SCRIPTS) {
        expect(pack!.translations[lang.code]?.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('auto-fills exact phrase packs and glossary words offline', () => {
    const loveRes = autoTranslateOffline('I love you!')
    expect(loveRes.matched).toBe('pack')
    expect(loveRes.translations.hi).toBe('मैं तुमसे प्यार करता हूँ')
    expect(loveRes.translations.ur).toBe('میں تم سے محبت کرتا ہوں')
    expect(loveRes.translations.si).toBe('මම ඔයාට ආදරෙයි')
    expect(loveRes.translations.hy).toBe('Ես քեզ սիրում եմ')
    expect(loveRes.translations.am).toBe('እወድሃለሁ')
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

describe('Ultra-HD text portrait engine & anti-repeat scheduler', () => {
  it('collects all 102 multilingual tokens with proper RTL direction for all 8 RTL scripts', () => {
    const tokens = collectMultilingualTokens(DEFAULT_PORTRAIT_STATE)
    const rtlCodes = MULTILINGUAL_SCRIPTS.filter(l => l.dir === 'rtl').map(l => l.code)
    expect(rtlCodes.length).toBe(8)
    for (const code of rtlCodes) {
      expect(tokens.find(t => t.langCode === code)?.dir).toBe('rtl')
    }
    expect(tokens.length).toBe(102)
  })

  it('cycles through all 102 languages before repeating any', () => {
    const tokens = collectMultilingualTokens(DEFAULT_PORTRAIT_STATE)
    const deck = new AntiRepeatDeck(tokens)
    let prev = ''
    const seen = new Set<string>()
    for (let i = 0; i < tokens.length; i++) {
      const picked = deck.next(prev ? [prev] : [])
      expect(picked.langCode).not.toBe(prev)
      seen.add(picked.langCode)
      prev = picked.langCode
    }
    expect(seen.size).toBe(102)
  })

  it('defaults to crisp micro-text size, 0% underlay, and diverse mix', () => {
    expect(DEFAULT_PORTRAIT_STATE.fontSize).toBeLessThanOrEqual(7)
    expect(DEFAULT_PORTRAIT_STATE.underlayOpacity).toBe(0)
    expect(DEFAULT_PORTRAIT_STATE.mixMode).toBe('diverse')
    expect(isLightHex('#0d0c0b')).toBe(false)
    expect(isLightHex('#f6f2ed')).toBe(true)
    expect(parseAspectRatio({ ratio: 'custom', customRatioW: 7, customRatioH: 10 })).toEqual([7, 10])
  })
})

describe('Compact 102-language QR preset & security', () => {
  it('encodes all 102 languages compactly as "*" without ever leaking private messages', () => {
    const secret = 'TOP_SECRET_CONFESSION_999'
    const state = {
      ...DEFAULT_PORTRAIT_STATE,
      mode: 'micro-dense' as const,
      phraseInput: secret,
      customLines: secret,
      fontSize: 4.5,
      edgeBoost: 70,
    }
    const encoded = encodeDesignConfig(state)
    expect(encoded.length).toBeLessThan(300)
    expect(encoded).not.toContain(secret)

    const decoded = decodeDesignConfig(`#preset=${encoded}`)
    expect(decoded?.mode).toBe('micro-dense')
    expect(decoded?.fontSize).toBe(4.5)
    expect(decoded?.enabledLangs?.length).toBe(102)
    expect(decoded && 'translations' in decoded).toBe(false)
    expect(decoded && 'phraseInput' in decoded).toBe(false)
  })

  it('escapes HTML characters and maintains EN/HI key parity', () => {
    expect(escapeHtml(`<img src=x onerror="1&2">`)).toBe('&lt;img src=x onerror=&quot;1&amp;2&quot;&gt;')
    expect(Object.keys(COPY.hi).sort()).toEqual(Object.keys(COPY.en).sort())
  })
})
