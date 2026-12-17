import 'server-only';

/**
 * The only file that reads process.env (standards UI-2).
 *
 * A missing setting stops the server at start with a clear message. There is no hidden
 * default: a site pointed at the wrong service would show the wrong numbers (rule 2).
 */
type Env = {
  readonly dataApiUrl: string;
  readonly dataApiKey: string;
  /** The styleguide and the nav entries that go with it are development only (UI-18). */
  readonly isDev: boolean;
};

const MISSING = 'Missing required environment variable';

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.trim() === '') {
    throw new Error(
      `${MISSING} ${name}. Copy .env.example to .env.local and fill it in ` +
        '(see docs/PLAN.md, "How frontend and backend stay out of each other\'s way").',
    );
  }
  return value;
}

function isLoopbackOrHttps(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol === 'https:') return true;
    return (
      protocol === 'http:' &&
      (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1')
    );
  } catch {
    return false;
  }
}

function readEnv(): Env {
  const dataApiUrl = required('DATA_API_URL');
  if (!isLoopbackOrHttps(dataApiUrl)) {
    throw new Error(
      `DATA_API_URL must be https, or http to this machine only: it carries the API key (UI-62). Got ${dataApiUrl}`,
    );
  }
  return {
    dataApiUrl: dataApiUrl.replace(/\/+$/, ''),
    dataApiKey: required('DATA_API_KEY'),
    isDev: process.env.NODE_ENV !== 'production',
  };
}

let cached: Env | undefined;

export const env: Env = new Proxy({} as Env, {
  get(_target, property: string) {
    cached ??= readEnv();
    return cached[property as keyof Env];
  },
});
