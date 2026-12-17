import { describe, expect, it } from 'vitest'
import { canRemoveDownload, compareVersions, folderInUse, isMissingFileError, shouldUse } from './androidUpdate.ts'

const running = '20261217T095204-f775d11'
const later = '20261218T080000-abc1234'

describe('Android app updates', () => {
  it('uses a later build that runs in this Android app', () => {
    expect(shouldUse({ build: later, minNative: '2.0.0' }, running, '2.0.0', [])).toBe('ready')
  })

  it('leaves the same or an older build alone', () => {
    expect(shouldUse({ build: running, minNative: '2.0.0' }, running, '2.0.0', [])).toBe('none')
    expect(shouldUse({ build: '20261216T000000-0000000', minNative: '2.0.0' }, running, '2.0.0', [])).toBe('none')
    expect(shouldUse({ build: '', minNative: '2.0.0' }, running, '2.0.0', [])).toBe('none')
  })

  it('asks for a new APK when the files need a newer Android app', () => {
    expect(shouldUse({ build: later, minNative: '2.1.0' }, running, '2.0.0', [])).toBe('needsApk')
  })

  it('skips a build that failed to start twice', () => {
    expect(shouldUse({ build: later, minNative: '2.0.0' }, running, '2.0.0', [later])).toBe('none')
  })

  it('compares versions by number', () => {
    expect(compareVersions('2.0.0', '2.0.0')).toBe(0)
    expect(compareVersions('2.0.0', '2.1.0')).toBe(-1)
    expect(compareVersions('10.0.0', '9.9.9')).toBe(1)
  })

  it('finds the downloaded folder the app runs from', () => {
    expect(folderInUse(`/data/user/0/io.github.popo54321.destinyatlas/files/web/${running}`)).toBe(running)
    expect(folderInUse(`/data/user/0/io.github.popo54321.destinyatlas/files/web/${running}/`)).toBe(running)
    expect(folderInUse('public')).toBe(null)
  })

  it('tidies old downloads, never the one in use or a newer one', () => {
    expect(canRemoveDownload('20261201T000000-1111111', running, running)).toBe(true)
    expect(canRemoveDownload(running, running, running)).toBe(false)
    expect(canRemoveDownload(later, running, running)).toBe(false)
  })

  it('knows a part of the app that failed to load', () => {
    expect(isMissingFileError(new TypeError('Failed to fetch dynamically imported module: x.js'))).toBe(true)
    expect(isMissingFileError(new Error('Something else'))).toBe(false)
  })
})
