import { describe, expect, it } from 'vitest'
import { getCombinedFilter, getFrameInsets } from '../src/canvas/renderComposition'
import { COPY } from '../src/i18n'
import { DEFAULT_STUDIO_STATE, TEMPLATES, createTextLayer, getCollageSlotCount, parseAspectRatio } from '../src/types'
import { escapeHtml } from '../src/utils/export'
import { decodeDesignConfig, encodeDesignConfig } from '../src/utils/presetQr'

describe('TASVEER scene model & presets', () => {
  it('parses standard and custom aspect ratios safely', () => {
    expect(parseAspectRatio({ ratio: '4:5', customRatioW: 4, customRatioH: 5 })).toEqual([4, 5])
    expect(parseAspectRatio({ ratio: '16:9', customRatioW: 4, customRatioH: 5 })).toEqual([16, 9])
    expect(parseAspectRatio({ ratio: 'custom', customRatioW: 7, customRatioH: 10 })).toEqual([7, 10])
    expect(parseAspectRatio({ ratio: 'custom', customRatioW: 999, customRatioH: 0 })).toEqual([30, 5])
  })

  it('returns accurate collage slot counts', () => {
    expect(getCollageSlotCount('single')).toBe(1)
    expect(getCollageSlotCount('split-v')).toBe(2)
    expect(getCollageSlotCount('split-h')).toBe(2)
    expect(getCollageSlotCount('grid-4')).toBe(4)
  })

  it('includes templates covering all blueprint categories', () => {
    const categories = new Set(TEMPLATES.map(t => t.category))
    for (const cat of ['Minimal', 'Vintage', 'Romantic', 'Editorial', 'Film', 'Polaroid', 'Cinematic', 'Scrapbook', 'Celebration', 'Portrait', 'Collage']) {
      expect(categories.has(cat)).toBe(true)
    }
  })
})

describe('Canvas renderer helpers', () => {
  it('computes frame insets for new and classic frames', () => {
    expect(getFrameInsets('none', 1000, 1000, true)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 })
    expect(getFrameInsets('polaroid', 1000, 1200, true).bottom).toBeGreaterThan(getFrameInsets('polaroid', 1000, 1200, true).top)
    expect(getFrameInsets('scrapbook', 1000, 1000, false)).toEqual({ top: 0, right: 0, bottom: 0, left: 0 })
    expect(getFrameInsets('postcard', 1000, 1000, true).bottom).toBeGreaterThan(0)
    expect(getFrameInsets('celebration', 1000, 1000, true).left).toBeGreaterThan(0)
  })

  it('builds combined CSS filters from adjustments and effects', () => {
    const filter = getCombinedFilter({
      ...DEFAULT_STUDIO_STATE,
      brightness: 110,
      contrast: 95,
      saturation: 120,
      warmth: 20,
      effect: 'monochrome',
      effectIntensity: 80,
    })
    expect(filter).toContain('brightness(110%)')
    expect(filter).toContain('grayscale(0.800)')
  })
})

describe('Privacy-safe QR preset encoding', () => {
  it('round-trips visual config and never leaks private text messages', () => {
    const secretMessage = 'PRIVATE_FAMILY_NOTE_12345'
    const state = {
      ...DEFAULT_STUDIO_STATE,
      selectedTemplate: 'Paper scrapbook',
      frameStyle: 'scrapbook' as const,
      decoration: 'tape' as const,
      collageLayout: 'grid-4' as const,
      ratio: 'custom',
      customRatioW: 5,
      customRatioH: 7,
      grain: 35,
      textLayers: [createTextLayer({ text: secretMessage })],
    }

    const encoded = encodeDesignConfig(state)
    expect(encoded).not.toContain(secretMessage)

    const decoded = decodeDesignConfig(`#preset=${encoded}`)
    expect(decoded).not.toBeNull()
    expect(decoded?.selectedTemplate).toBe('Paper scrapbook')
    expect(decoded?.frameStyle).toBe('scrapbook')
    expect(decoded?.decoration).toBe('tape')
    expect(decoded?.collageLayout).toBe('grid-4')
    expect(decoded?.ratio).toBe('custom')
    expect(decoded?.customRatioW).toBe(5)
    expect(decoded?.customRatioH).toBe(7)
    expect(decoded?.grain).toBe(35)
    expect(decoded && 'textLayers' in decoded).toBe(false)
  })

  it('rejects malformed preset payloads safely', () => {
    expect(decodeDesignConfig('not-valid-base64')).toBeNull()
    expect(decodeDesignConfig('#preset=')).toBeNull()
  })
})

describe('Security & localization', () => {
  it('escapes HTML special characters in exported memory cards', () => {
    expect(escapeHtml(`<script>"alert('x')"&</script>`)).toBe('&lt;script&gt;&quot;alert(&#39;x&#39;)&quot;&amp;&lt;/script&gt;')
  })

  it('maintains full English and Hindi key parity', () => {
    const enKeys = Object.keys(COPY.en).sort()
    const hiKeys = Object.keys(COPY.hi).sort()
    expect(hiKeys).toEqual(enKeys)
  })
})
