const TEAM_LOGO_CACHE = new Map<string, string | undefined>();

const normalizeTeamName = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const toSafeString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

const fallbackDomainsByTeam: Record<string, string> = {
  'real madrid': 'realmadrid.com',
  'manchester city': 'mancity.com',
  'man city': 'mancity.com',
  'al hilal': 'alhilal.com',
  'al-hilal': 'alhilal.com',
  'al nassr': 'alnassr.sa',
  'al-nassr': 'alnassr.sa',
  'etihad jeddah': 'ittihadclub.sa',
  'al ittihad': 'ittihadclub.sa',
  'al-ittihad': 'ittihadclub.sa',
};

const fallbackLogosByTeam: Record<string, string> = {
  'real madrid': 'https://r2.thesportsdb.com/images/media/team/badge/vwvwrw1473502969.png',
  'manchester city': 'https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png',
  'man city': 'https://r2.thesportsdb.com/images/media/team/badge/vwpvry1467462651.png',
};

const buildClearbitUrlFromDomain = (domain: string) => {
  const cleaned = domain.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
  return cleaned ? `https://logo.clearbit.com/${cleaned}` : undefined;
};

export async function fetchTeamLogoFromWebsite(teamName?: string): Promise<string | undefined> {
  const safeTeamName = toSafeString(teamName);
  if (!safeTeamName) return undefined;

  const cacheKey = normalizeTeamName(safeTeamName);
  if (TEAM_LOGO_CACHE.has(cacheKey)) {
    return TEAM_LOGO_CACHE.get(cacheKey);
  }

  try {
    const response = await fetch(
      `https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(safeTeamName)}`
    );

    if (!response.ok) {
      TEAM_LOGO_CACHE.set(cacheKey, undefined);
      return undefined;
    }

    const payload = await response.json();
    const teams = Array.isArray(payload?.teams) ? payload.teams : [];
    const exactMatch =
      teams.find((item: any) => normalizeTeamName(String(item?.strTeam || '')) === cacheKey) ||
      teams.find((item: any) => normalizeTeamName(String(item?.strTeamAlternate || '')) === cacheKey);
    const team = exactMatch || teams[0];

    const badge =
      toSafeString(team?.strBadge) ||
      toSafeString(team?.strTeamBadge) ||
      toSafeString(team?.strLogo);
    if (badge) {
      TEAM_LOGO_CACHE.set(cacheKey, badge);
      return badge;
    }

    const website = toSafeString(team?.strWebsite);
    if (website) {
      const clearbitUrl = buildClearbitUrlFromDomain(website);
      TEAM_LOGO_CACHE.set(cacheKey, clearbitUrl);
      return clearbitUrl;
    }
  } catch {
    // Ignore network errors and return fallback icon in UI.
  }

  const mappedLogo = fallbackLogosByTeam[cacheKey];
  if (mappedLogo) {
    TEAM_LOGO_CACHE.set(cacheKey, mappedLogo);
    return mappedLogo;
  }

  const mappedDomain = fallbackDomainsByTeam[cacheKey];
  if (mappedDomain) {
    const mappedUrl = buildClearbitUrlFromDomain(mappedDomain);
    TEAM_LOGO_CACHE.set(cacheKey, mappedUrl);
    return mappedUrl;
  }

  TEAM_LOGO_CACHE.set(cacheKey, undefined);
  return undefined;
}
