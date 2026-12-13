import { afterEach, describe, expect, it, vi } from 'vitest'

import { isAdmin } from '~/auth/admin'

type Claims = Parameters<typeof isAdmin>[0]['sessionClaims']

const withClaims = (claims: unknown) => ({ sessionClaims: claims as Claims })

describe('isAdmin', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('should return true when metadata.role is admin', () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', '')
    expect(isAdmin(withClaims({ metadata: { role: 'admin' } }))).toBe(true)
  })

  it('should return false when metadata.role is a different value', () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', '')
    expect(isAdmin(withClaims({ metadata: { role: 'user' } }))).toBe(false)
  })

  it('should return false when the claims have no metadata', () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', '')
    expect(isAdmin(withClaims({}))).toBe(false)
  })

  it('should return false when the user is signed out', () => {
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', '')
    expect(isAdmin(withClaims(null))).toBe(false)
    expect(isAdmin(withClaims(undefined))).toBe(false)
  })

  it('should return true under dev bypass with no claims', () => {
    vi.stubEnv('DEV', true)
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', 'true')
    expect(isAdmin(withClaims(null))).toBe(true)
  })

  it('should ignore dev bypass outside of dev', () => {
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_DEV_BYPASS_AUTH', 'true')
    expect(isAdmin(withClaims(null))).toBe(false)
  })
})
