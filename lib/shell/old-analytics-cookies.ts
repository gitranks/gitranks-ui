/** Google Analytics' own cookies: `_ga`, `_ga_<property>`, and the ones its other set-ups add. */
const ANALYTICS_COOKIE = /^(?:_ga|_gid|_gat|_gac|_gcl)(?:_|$)/;

/** The domains a cookie of a page at `host` may be set for, the host's own (none named) first. */
const domainsOf = (host: string): (string | null)[] => {
  const labels = host.split('.');
  return [null, ...labels.slice(0, -1).map((_, at) => labels.slice(at).join('.'))];
};

/** The `document.cookie` lines that remove every analytics cookie in `cookies`, wherever on `host` each was set. */
export function analyticsCookieRemovals(cookies: string, host: string): string[] {
  const names = cookies
    .split(';')
    .map((cookie) => cookie.split('=')[0].trim())
    .filter((name) => ANALYTICS_COOKIE.test(name));
  return names.flatMap((name) =>
    domainsOf(host).map((domain) => `${name}=; path=/; max-age=0${domain ? `; domain=${domain}` : ''}`),
  );
}
