// Verifies "Sign in with Google" ID tokens.
// https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

const KEYS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS = ['accounts.google.com', 'https://accounts.google.com'];

let cache = { keys: [], expires: 0 };

/** Google rotates its signing keys, so they are refetched when stale or when a key id is new. */
async function signingKey(kid) {
  let key = cache.keys.find((k) => k.kid === kid);
  if (!key || cache.expires <= Date.now()) {
    const response = await fetch(KEYS_URL);
    if (!response.ok) throw new Error(`Google keys: HTTP ${response.status}`);
    const maxAge = Number(response.headers.get('Cache-Control')?.match(/max-age=(\d+)/)?.[1] ?? 0);
    cache = { keys: (await response.json()).keys, expires: Date.now() + maxAge * 1000 };
    key = cache.keys.find((k) => k.kid === kid);
  }
  return key;
}

const bytes = (base64url) =>
  Uint8Array.from(atob(base64url.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const decode = (part) => JSON.parse(new TextDecoder().decode(bytes(part)));

/** Returns the token's claims if Google signed it for this site and it is current, otherwise null. */
export async function verifyGoogleToken(token, clientId) {
  let header, claims, signature, signed;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    header = decode(parts[0]);
    claims = decode(parts[1]);
    signature = bytes(parts[2]);
    signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  } catch {
    return null;
  }
  // The algorithm is fixed here; the token does not get to choose it.
  if (header?.alg !== 'RS256') return null;
  const jwk = await signingKey(header.kid);
  if (!jwk) return null;
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
  const publicKey = await crypto.subtle.importKey('jwk', jwk, algorithm, false, ['verify']);
  if (!(await crypto.subtle.verify(algorithm, publicKey, signature, signed))) return null;

  const valid =
    claims.aud === clientId &&
    ISSUERS.includes(claims.iss) &&
    claims.exp * 1000 > Date.now() &&
    claims.email_verified === true &&
    typeof claims.sub === 'string' &&
    typeof claims.email === 'string';
  return valid ? claims : null;
}
