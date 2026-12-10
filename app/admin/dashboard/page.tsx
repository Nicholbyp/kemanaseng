
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Utensils,
  Coffee,
  MapPin,
  LayoutGrid,
  LogOut,
  Sparkles,
  House,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';

type Counts = {
  all: number;
  food: number;
  drinks: number;
  places: number;
};

export default function AdminDashboard() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [counts, setCounts] = useState<Counts>({
    all: 0,
    food: 0,
    drinks: 0,
    places: 0,
  });
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCounts() {
      const { data, error } = await supabase
        .from('items')
        .select('category');

      if (error) {
        if (active) setError(error.message);
        return;
      }

      if (active && data) {
        setCounts({
          all: data.length,
          food: data.filter((item) => item.category === 'Food').length,
          drinks: data.filter((item) => item.category === 'Drinks').length,
          places: data.filter((item) => item.category === 'Places').length,
        });
      }
    }

    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!active) return;

      if (!session) {
        router.replace('/admin/login');
        return;
      }

      setChecking(false);
      await loadCounts();
    }

    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace('/admin/login');
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
  }

  const stats = [
    {
      label: 'All Items',
      value: counts.all,
      icon: LayoutGrid,
      color: '#17243c',
      background: '#edf0f5',
    },
    {
      label: 'Food',
      value: counts.food,
      icon: Utensils,
      color: '#d9829e',
      background: '#f9edf1',
    },
    {
      label: 'Drinks',
      value: counts.drinks,
      icon: Coffee,
      color: '#8b85b7',
      background: '#f0eff7',
    },
    {
      label: 'Places',
      value: counts.places,
      icon: MapPin,
      color: '#6c9d91',
      background: '#edf5f2',
    },
  ];

  if (checking) {
    return (
      <main className="loading-screen">
        <Heart size={25} fill="#d9829e" color="#d9829e" />
        <p>Checking access...</p>

        <style jsx>{`
          .loading-screen {
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 12px;
            background: #faf8f8;
            color: #17243c;
            font-family: 'Plus Jakarta Sans', sans-serif;
          }
          p {
            margin: 0;
            font-size: 13px;
            color: #9297a1;
          }
        `}</style>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <div className="container">
        <header className="topbar">
          <Link href="/" className="brand">
            <span className="brand-icon">
              <Heart size={23} fill="currentColor" />
            </span>
            <span>
              <strong>kemanaseng?</strong>
              <small>our little collection</small>
            </span>
          </Link>

          <span className="admin-label">ADMIN SPACE</span>
        </header>

        <section className="welcome">
          <div className="welcome-content">
            <span className="eyebrow">
              <Sparkles size={13} />
              KEMANASENG ADMIN
            </span>

            <h1>Welcome back, cupleking <span>♡</span></h1>

            <p>
              Manage your little collection of memories, places,
              food, and drinks.
            </p>
          </div>

          <Heart className="decor-heart" size={150} strokeWidth={0.8} />
        </section>

        <section className="collection-section">
          <div className="section-heading">
            <div>
              <h2>Your Collection</h2>
              <p>A little overview of your items</p>
            </div>

            <span className="collection-count">
              {counts.all} items
            </span>
          </div>

          {error && (
            <p className="error-message">
              Failed to load statistics: {error}
            </p>
          )}

          <div className="stats-grid">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="stat-card" key={stat.label}>
                  <div
                    className="stat-icon"
                    style={{
                      color: stat.color,
                      background: stat.background,
                    }}
                  >
                    <Icon size={20} />
                  </div>

                  <div>
                    <p>{stat.label}</p>
                    <strong>{stat.value}</strong>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="note">
          <Heart size={17} fill="#d9829e" color="#d9829e" />
          <p>
            Every little place and moment deserves a spot in this collection.
          </p>
        </section>

        <footer>
          Made with love ♡ kemanaseng?
        </footer>
      </div>

      <nav className="bottom-nav">
        <Link href="/" className="nav-item">
          <House size={20} />
          <span>Home</span>
        </Link>

        <Link href="/admin/items" className="nav-item active">
          <LayoutGrid size={20} />
          <span>Collection</span>
        </Link>

        <button className="nav-item" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </nav>

      <style jsx>{`
        .dashboard {
          min-height: 100vh;
          padding: 30px 24px 125px;
          background: #faf8f8;
          color: #17243c;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .container {
          width: 100%;
          max-width: 1060px;
          margin: 0 auto;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 34px;
        }

        .brand {
          display: inline-flex;
          align-items: center;
          gap: 11px;
          color: #17243c;
          text-decoration: none;
        }

        .brand-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #f7e9ee;
          color: #d9829e;
        }

        .brand strong {
          display: block;
          font-size: 17px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .brand small {
          display: block;
          margin-top: 3px;
          color: #9297a1;
          font-size: 10px;
        }

        .admin-label {
          padding: 8px 12px;
          border-radius: 20px;
          background: #f7e9ee;
          color: #bd718c;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .welcome {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          min-height: 220px;
          padding: 38px 42px;
          border-radius: 25px;
          background: linear-gradient(120deg, #17243c, #293c5a);
          color: white;
        }

        .welcome-content {
          position: relative;
          z-index: 1;
          max-width: 540px;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 17px;
          color: #f2b9cb;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.8px;
        }

        h1 {
          margin: 0 0 12px;
          font-size: clamp(25px, 4vw, 34px);
          line-height: 1.25;
          letter-spacing: -1px;
        }

        h1 span {
          color: #f2b9cb;
        }

        .welcome-content > p {
          max-width: 450px;
          margin: 0;
          color: #d9dfeb;
          font-size: 13px;
          line-height: 1.8;
        }

        .decor-heart {
          position: absolute;
          right: 55px;
          bottom: -38px;
          color: white;
          opacity: 0.07;
          transform: rotate(-12deg);
        }

        .collection-section {
          margin-top: 37px;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 17px;
        }

        .section-heading h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .section-heading p {
          margin: 5px 0 0;
          color: #9297a1;
          font-size: 11px;
        }

        .collection-count {
          padding: 7px 11px;
          border-radius: 20px;
          background: #f7e9ee;
          color: #bd718c;
          font-size: 10px;
          font-weight: 700;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 15px;
          min-width: 0;
          padding: 20px;
          border: 1px solid #f0e9ec;
          border-radius: 18px;
          background: white;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .stat-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 22px rgba(23, 36, 60, 0.05);
        }

        .stat-icon {
          display: grid;
          flex-shrink: 0;
          width: 43px;
          height: 43px;
          place-items: center;
          border-radius: 14px;
        }

        .stat-card p {
          margin: 0 0 5px;
          color: #9297a1;
          font-size: 11px;
        }

        .stat-card strong {
          font-size: 25px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .error-message {
          margin: 0 0 14px;
          color: #b42318;
          font-size: 12px;
        }

        .note {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 28px;
          padding: 17px 19px;
          border: 1px solid #f0e9ec;
          border-radius: 16px;
          background: white;
        }

        .note p {
          margin: 0;
          color: #858b96;
          font-size: 11px;
          line-height: 1.7;
        }

        footer {
          margin-top: 40px;
          color: #b0aab0;
          font-size: 10px;
          text-align: center;
        }

        .bottom-nav {
          position: fixed;
          z-index: 50;
          right: 0;
          bottom: 0;
          left: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 12px 20px calc(12px + env(safe-area-inset-bottom));
          border-top: 1px solid #eee7ea;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(14px);
          box-shadow: 0 -5px 24px rgba(23, 36, 60, 0.04);
        }

        .nav-item {
          display: flex;
          flex: 1;
          max-width: 180px;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          padding: 7px 10px;
          border: 0;
          border-radius: 13px;
          background: transparent;
          color: #9297a1;
          text-decoration: none;
          font: inherit;
          font-size: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .nav-item:hover {
          background: #faf3f5;
          color: #bd718c;
        }

        .nav-item.active {
          background: #f9edf1;
          color: #c77793;
          font-weight: 800;
        }

        @media (max-width: 760px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .welcome {
            min-height: 205px;
            padding: 30px;
          }

          .decor-heart {
            right: 10px;
            opacity: 0.05;
          }
        }

        @media (max-width: 480px) {
          .dashboard {
            padding: 20px 16px 120px;
          }

          .topbar {
            margin-bottom: 25px;
          }

          .brand strong {
            font-size: 15px;
          }

          .welcome {
            min-height: 190px;
            padding: 25px 22px;
            border-radius: 20px;
          }

          .welcome-content > p {
            font-size: 11px;
          }

          .collection-section {
            margin-top: 30px;
          }

          .stat-card {
            gap: 11px;
            padding: 15px 13px;
            border-radius: 15px;
          }

          .stat-icon {
            width: 37px;
            height: 37px;
            border-radius: 12px;
          }

          .stat-card p {
            font-size: 10px;
          }

          .stat-card strong {
            font-size: 22px;
          }

          .note {
            padding: 14px;
          }

          .bottom-nav {
            gap: 4px;
            padding-right: 12px;
            padding-left: 12px;
          }
        }
      `}</style>
    </main>
  );
}
