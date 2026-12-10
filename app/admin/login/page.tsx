
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import { supabase } from '@/lib/supabase';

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
      <section className="top-section admin-login-top">
        <Header />
      </section>

      <section className="admin-login-container">
        <form className="admin-login-card" onSubmit={handleLogin}>
          <div className="admin-login-logo">
            <Heart size={25} fill="currentColor" />
          </div>

          <p className="admin-login-subtitle">WELCOME BACK</p>
          <h1>Admin Login</h1>
          <p className="admin-login-description">
            Sign in to manage your little collection.
          </p>

          <div className="admin-login-field">
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p className="admin-login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
            {!loading && <ArrowRight size={16} />}
          </button>

          <Link href="/" className="admin-login-back">
            ← Back to collection
          </Link>
        </form>
      </section>

      <footer className="admin-login-footer">
        Made with love <span>♥</span> kemanaseng?
      </footer>
    </main>
  );
}
