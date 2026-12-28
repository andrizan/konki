const IV_BYTES = 12
const ALGORITHM = 'AES-GCM'

async function deriveKey(secret: string) {
  const encoder = new TextEncoder()
  const material = await crypto.subtle.importKey('raw', encoder.encode(secret), 'HKDF', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: encoder.encode('konki cookies') },
    material,
    { name: ALGORITHM, length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export const toBase64Url = (bytes: Uint8Array) =>
  btoa(Array.from(bytes, (byte) => String.fromCodePoint(byte)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')

const fromBase64Url = (text: string) =>
  Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.codePointAt(0) ?? 0)

/** Encrypts a value for storage in a cookie. Nobody without the secret can read or change it. */
export async function seal(value: unknown, secret: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
  const data = new TextEncoder().encode(JSON.stringify(value))
  const encrypted = await crypto.subtle.encrypt({ name: ALGORITHM, iv }, await deriveKey(secret), data)
  return toBase64Url(new Uint8Array([...iv, ...new Uint8Array(encrypted)]))
}

/** Returns null when the text was changed, cut off, or sealed with another secret. */
export async function unseal<Value>(sealed: string, secret: string): Promise<Value | null> {
  try {
    const bytes = fromBase64Url(sealed)
    const iv = bytes.slice(0, IV_BYTES)
    const data = await crypto.subtle.decrypt({ name: ALGORITHM, iv }, await deriveKey(secret), bytes.slice(IV_BYTES))
    return JSON.parse(new TextDecoder().decode(data))
  } catch {
    return null
  }
}
