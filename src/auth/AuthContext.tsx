import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import * as authApi from '../api/auth';
import { TOKEN_KEY, USER_KEY } from '../api/client';
import { toApiError } from '../api/errors';
import type { Role, SessionUser } from '../api/types';

interface AuthValue {
  user: SessionUser | null;
  role: Role | null;
  ready: boolean; // false until /auth/me answers
  signIn(identifier: string, password: string): Promise<SessionUser>;
  signOut(): Promise<void>;
  is: (...roles: Role[]) => boolean;
}
const AuthContext = createContext<AuthValue | null>(null);

function readUser(): SessionUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(readUser);
  // No token means there is nothing to verify, so the gate may render at once.
  const [ready, setReady] = useState(() => !localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    // A stored user is a guess; /auth/me is the truth. It also catches a
    // token that an admin revoked by deactivating the account.
    if (!localStorage.getItem(TOKEN_KEY)) return;
    authApi
      .me()
      .then((profile) => {
        // /auth/me answers the profile shape; the shell and the pages read the
        // login shape, so map it once here.
        const fresh = authApi.toSessionUser(profile);
        setUser(fresh);
        localStorage.setItem(USER_KEY, JSON.stringify(fresh));
      })
      .catch((error: unknown) => {
        // Only a 401 means the session is dead. A 404 or 5xx (for example
        // while GET /auth/me is not deployed yet, US-2.3) must not sign the
        // user out on every refresh; the cached user stays until then.
        if (toApiError(error).status !== 401) return;
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      })
      .finally(() => setReady(true));
  }, []);

  const signIn = useCallback(async (identifier: string, password: string) => {
    const res = await authApi.login(identifier, password);
    localStorage.setItem(TOKEN_KEY, res.accessToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  }, []);

  const signOut = useCallback(async () => {
    // Order matters (US-6.1 step 2): close the stream first, then clear.
    try {
      await authApi.logout();
    } catch {
      /* a dead token is fine */
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      user,
      ready,
      role: user?.role ?? null,
      signIn,
      signOut,
      is: (...roles: Role[]) => !!user && roles.includes(user.role),
    }),
    [user, ready, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
