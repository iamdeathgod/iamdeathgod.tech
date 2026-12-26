import { SITE_CONFIG } from '../config.js';

let cachedResult = null;
let inflightPromise = null;

/**
 * Loads public, non-fork GitHub repositories (excluding SafeBoxx, which has its
 * own centerpiece lockbox) from the live GitHub REST API.
 *
 * Intentionally omits star counts and never invents fallback repositories.
 */
export async function fetchPublicRepos({ force = false } = {}) {
  if (cachedResult && !force) {
    return cachedResult;
  }
  if (inflightPromise && !force) {
    return inflightPromise;
  }

  const excluded = new Set(
    (SITE_CONFIG.terminal.excludeRepos || []).map((name) => name.toLowerCase())
  );

  inflightPromise = (async () => {
    try {
      const response = await fetch(SITE_CONFIG.terminal.apiUrl, {
        headers: {
          Accept: 'application/vnd.github+json',
        },
      });

      if (!response.ok) {
        const message =
          response.status === 403
            ? 'GitHub API rate limit reached. Open GitHub directly to browse public repositories.'
            : `GitHub API returned HTTP ${response.status}.`;
        return {
          status: 'error',
          message,
          repos: [],
        };
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        return {
          status: 'error',
          message: 'Unexpected response format from GitHub API.',
          repos: [],
        };
      }

      const repos = data
        .filter((repo) => repo && !repo.private && !repo.fork)
        .filter((repo) => !excluded.has(String(repo.name || '').toLowerCase()))
        .map((repo) => ({
          name: String(repo.name),
          description: repo.description ? String(repo.description) : '',
          language: repo.language ? String(repo.language) : '',
          url: String(repo.html_url),
          updatedAt: repo.pushed_at ? String(repo.pushed_at).slice(0, 10) : '',
        }));

      cachedResult = {
        status: 'ok',
        message: '',
        repos,
      };
      return cachedResult;
    } catch {
      return {
        status: 'error',
        message: 'Could not reach the GitHub API right now (offline or blocked).',
        repos: [],
      };
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}
