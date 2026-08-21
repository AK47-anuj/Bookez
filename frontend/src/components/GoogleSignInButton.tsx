import React, { useEffect, useRef, useState } from 'react';
import type { UserProfile } from '../types';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: { client_id: string; callback: (response: { credential?: string }) => void }) => void;
          renderButton: (element: HTMLElement, options: Record<string, unknown>) => void;
        };
      };
    };
  }
}

type GoogleUser = UserProfile & {
  role: 'customer' | 'owner';
};

interface Props {
  role: 'customer' | 'owner';
  onAuthenticated: (user: GoogleUser) => void;
  onError: (message: string) => void;
}

const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export function GoogleSignInButton({ role, onAuthenticated, onError }: Props) {
  const element = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    const render = () => {
      if (!window.google || !element.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: handleCredential });
      element.current.replaceChildren();
      window.google.accounts.id.renderButton(element.current, { theme: 'outline', size: 'large', width: 360, text: 'continue_with' });
    };
    const script = document.querySelector<HTMLScriptElement>('script[data-google-identity]');
    if (script) {
      script.addEventListener('load', render);
      render();
      return () => script.removeEventListener('load', render);
    }
  }, [role]);

  async function handleCredential(response: { credential?: string }) {
    if (!response.credential) return onError('Google Sign-In was cancelled or did not return a credential.');
    setLoading(true);
    try {
      const login = await fetch(`${apiBase}/auth/google`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential: response.credential }),
      });
      const result = await login.json();
      if (!login.ok) throw new Error(result.message || 'Google Sign-In failed.');
      let user = result.data.user as GoogleUser;
      if (result.data.onboardingRequired) {
        const onboarding = await fetch(`${apiBase}/auth/google/onboarding`, {
          method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role }),
        });
        const onboarded = await onboarding.json();
        if (!onboarding.ok) throw new Error(onboarded.message || 'Could not complete account setup.');
        user = onboarded.data.user as GoogleUser;
      }
      onAuthenticated(user);
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Google Sign-In failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return <p className="text-xs text-red-700">Google Sign-In is not configured. Set VITE_GOOGLE_CLIENT_ID.</p>;
  }
  return <div className="space-y-2"><div ref={element} className="flex justify-center min-h-10" />{loading && <p className="text-xs text-center text-[#7A7874]">Signing you in securely…</p>}</div>;
}
