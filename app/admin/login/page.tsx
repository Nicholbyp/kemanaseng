
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

export default function AdminLogin() {
  const router = useRouter();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (username.trim() !== 'cupleking') {
      setError('Username tidak ditemukan.');
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: 'shilvianichol@gmail.com',
      password,
    });

    setLoading(false);

    if (error) {
      setError('Login gagal. Periksa kembali password kamu.');
      return;
    }

    router.push('/admin/dashboard');
  }

  return (
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <div className="admin-login-logo">♡</div>

        <p className="admin-login-subtitle">WELCOME BACK</p>
        <h1>Admin Login</h1>
        <p className="admin-login-description">
          Sign in to manage your little collection.
        </p>

        <label>Username</label>
        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <Link href="/" className="admin-login-back">
  Back to collection
</Link>
      </form>
    </main>
  );
}
