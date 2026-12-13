// Clerk copies the user's `publicMetadata` into the session token under
// `metadata`. This needs a session token customization on each Clerk
// instance: `{ "metadata": "{{user.public_metadata}}" }`.
export {}

declare global {
  interface CustomJwtSessionClaims {
    metadata?: {
      role?: 'admin'
    }
  }
}
