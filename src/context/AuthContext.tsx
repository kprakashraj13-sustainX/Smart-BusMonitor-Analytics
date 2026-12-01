import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: 'email';
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  authError: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

interface AuthResponse {
  user?: User | null;
  csrfToken?: string;
  error?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
let csrfToken: string | null = null;

async function readResponse(response: Response): Promise<AuthResponse> {
  const payload: unknown = await response.json().catch(() => null);
  const result =
    typeof payload === 'object' && payload !== null
      ? (payload as AuthResponse)
      : {};

  if (!response.ok) {
    throw new Error(result.error || 'Authentication request failed');
  }

  return result;
}

async function getCsrfToken(): Promise<string> {
  const response = await fetch('/api/csrf-token', { credentials: 'include' });
  const result = await readResponse(response);
  if (!result.csrfToken) throw new Error('Could not get a security token. Refresh and try again.');
  csrfToken = result.csrfToken;
  return csrfToken;
}

async function postAuth(path: string, body?: object): Promise<AuthResponse> {
  const token = await getCsrfToken();
  const response = await fetch(path, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': token,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await readResponse(response);
  if (result.csrfToken) csrfToken = result.csrfToken;
  return result;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      // Remove credentials left behind by the old localStorage-only demo.
      localStorage.removeItem('smart_city_users');
      localStorage.removeItem('smart_city_session');

      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        const result = await readResponse(response);
        if (active) setUser(result.user ?? null);
      } catch {
        if (active) setAuthError('Could not connect to the login server. Start the app with npm run dev and refresh.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void restoreSession();
    return () => { active = false; };
  }, []);

  const login = async (email: string, password: string) => {
    setAuthError(null);
    const result = await postAuth('/api/auth/login', { email, password });
    if (!result.user) throw new Error('The server did not return a user account.');
    setUser(result.user);
  };

  const register = async (name: string, email: string, password: string) => {
    setAuthError(null);
    const result = await postAuth('/api/auth/register', { name, email, password });
    if (!result.user) throw new Error('The server did not return a user account.');
    setUser(result.user);
  };

  const logout = async () => {
    await postAuth('/api/auth/logout');
    csrfToken = null;
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, authError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
