/**
 * The public half of each key this server may sign with, by kid (P-256, SPKI PEM). The API accepts a key token only
 * when it knows the key, and answers 401 to one it does not, so a key is used only when its kid is listed here and its
 * public half is the one listed: anything else is refused and the server signs with the shared secret. A new key's
 * line lands here before its kid reaches the server's environment.
 */
export const PINNED_PUBLIC_KEYS: Readonly<Record<string, string>> = {
  'gitranks-ui-1': [
    '-----BEGIN PUBLIC KEY-----',
    'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE+E6Tu3n4dCpPsg7WkQCM9U2Uchcf',
    'QmnfBtRMc58i63WB0uzYC5mp/rQSXC1Qm9ZvvK+67kRfF8YMc46w1ji2hg==',
    '-----END PUBLIC KEY-----',
    '',
  ].join('\n'),
};
