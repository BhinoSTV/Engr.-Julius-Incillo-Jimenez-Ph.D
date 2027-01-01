import { useEffect, useRef, useState } from 'react';
import { GOOGLE_CLIENT_ID } from './google';

interface GoogleIdentity {
  initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
  renderButton(parent: HTMLElement, options: { theme: 'outline'; size: 'large'; text: string; width: number }): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

let script: Promise<GoogleIdentity> | undefined;

/** Google requires its script to be loaded from its own servers; it loads only where the button is shown. */
function loadGoogle(): Promise<GoogleIdentity> {
  script ??= new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.src = 'https://accounts.google.com/gsi/client';
    tag.async = true;
    tag.onload = () => resolve(window.google!.accounts.id);
    tag.onerror = () => {
      script = undefined;
      tag.remove();
      reject(new Error('Google sign-in could not load.'));
    };
    document.head.appendChild(tag);
  });
  return script;
}

interface Props {
  text: 'continue_with' | 'signin_with';
  onCredential: (credential: string) => void;
}

const GoogleButton = ({ text, onCredential }: Props) => {
  const holder = useRef<HTMLDivElement>(null);
  const handler = useRef(onCredential);
  handler.current = onCredential;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    loadGoogle().then(
      (google) => {
        const element = holder.current;
        if (!current || !element) return;
        google.initialize({ client_id: GOOGLE_CLIENT_ID, callback: (r) => handler.current(r.credential) });
        element.replaceChildren();
        google.renderButton(element, {
          theme: 'outline',
          size: 'large',
          text,
          width: Math.min(element.clientWidth, 400),
        });
      },
      () => current && setFailed(true),
    );
    return () => {
      current = false;
    };
  }, [text]);

  if (failed)
    return <p className="text-sm text-muted-foreground">Google sign-in could not load. Use a player name and password instead.</p>;
  return <div ref={holder} className="flex min-h-[40px] w-full" />;
};

export default GoogleButton;
