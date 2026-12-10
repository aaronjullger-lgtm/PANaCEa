import { useState } from 'react';
import { SignIn, SignUp } from '@clerk/clerk-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ConceptLanding } from './ConceptLanding';

type AuthMode = 'sign-in' | 'sign-up';

const clerkAppearance = {
  elements: {
    rootBox: 'mx-auto w-full',
    card: 'bg-transparent shadow-none border-0',
    headerTitle: 'hidden',
    headerSubtitle: 'hidden',
    socialButtonsBlockButton:
      'bg-atlas-glass border border-atlas-border text-atlas-white hover:bg-atlas-elevated transition',
    formButtonPrimary:
      'bg-atlas-cyan text-atlas-background hover:bg-atlas-white shadow-[0_18px_52px_-24px_var(--atlas-accent-cyan)]',
    formFieldLabel: 'text-atlas-muted',
    formFieldInput:
      'bg-atlas-background-soft border-atlas-border text-atlas-white placeholder:text-atlas-muted focus:border-atlas-cyan',
    footerActionLink: 'text-atlas-cyan hover:text-atlas-white',
  },
};

function AuthDialog({
  authMode,
  onClose,
  opener,
}: {
  authMode: AuthMode;
  onClose: () => void;
  opener: HTMLElement | null;
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        onCloseAutoFocus={(event) => {
          if (opener?.isConnected) {
            event.preventDefault();
            opener.focus({ preventScroll: true });
          }
        }}
        className="theme-diagnostic-atlas max-h-[90dvh] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto overscroll-contain border-atlas-border bg-[color-mix(in_srgb,var(--atlas-bg-elevated)_94%,transparent)] p-0 text-atlas-white shadow-atlas-glass sm:rounded-2xl"
      >
        <DialogHeader className="border-b border-atlas-border px-6 py-5 pr-14 text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-atlas-cyan">
            StudyPanacea access
          </p>
          <DialogTitle className="mt-2 font-poppins text-2xl font-semibold leading-tight text-atlas-white">
            {authMode === 'sign-up' ? 'Start your adaptive plan.' : 'Return to your study surface.'}
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-6 text-atlas-muted">
            {authMode === 'sign-up'
              ? 'Create an account to begin targeted questions, clinical image training, and readiness tracking.'
              : 'Sign in to resume your review queue, weak-area plan, and exam timeline.'}
          </DialogDescription>
        </DialogHeader>

        <div className="px-4 py-6 sm:px-6">
          {authMode === 'sign-up' ? (
            <SignUp appearance={clerkAppearance} fallbackRedirectUrl="/" />
          ) : (
            <SignIn appearance={clerkAppearance} fallbackRedirectUrl="/" />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function LandingPage() {
  const [auth, setAuth] = useState<{ mode: AuthMode; opener: HTMLElement | null } | null>(null);
  function openAuth(mode: AuthMode) {
    // The production Clerk instance accepts the product domain. Pages previews
    // can run the anonymous cases locally and hand account access to the app.
    const host = window.location.hostname;
    if (host === 'panacea-9ke.pages.dev' || host.endsWith('.panacea-9ke.pages.dev')) {
      window.location.assign('https://studypanacea.com/study');
      return;
    }
    setAuth({
      mode,
      opener: document.activeElement instanceof HTMLElement ? document.activeElement : null,
    });
  }
  return (
    <>
      <ConceptLanding onSignIn={() => openAuth('sign-in')} onSignUp={() => openAuth('sign-up')} />
      {auth && (
        <AuthDialog authMode={auth.mode} opener={auth.opener} onClose={() => setAuth(null)} />
      )}
    </>
  );
}
