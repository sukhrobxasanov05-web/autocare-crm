'use client';

import { useEffect, useState } from 'react';
import AuthModal from './AuthModal';
import { clearAuthSession, getStoredUser } from './lib/auth';

export function AuthHeaderControls() {
  const [user, setUser] = useState(null);
  const [checked, setChecked] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    if (!stored) {
      setModalOpen(true);
    }
    setChecked(true);
  }, []);

  function handleLogout() {
    clearAuthSession();
    setUser(null);
    setModalOpen(true);
  }

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          {user ? user.name : 'Регистрация'}
        </button>

        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-100"
          >
            Выйти
          </button>
        )}
      </div>

      {checked && (
        <AuthModal
          isOpen={modalOpen}
          required={!user}
          onClose={() => {
            if (user) setModalOpen(false);
          }}
          onSuccess={(loggedUser) => {
            setUser(loggedUser);
            setModalOpen(false);
          }}
        />
      )}
    </>
  );
}

export default AuthHeaderControls;