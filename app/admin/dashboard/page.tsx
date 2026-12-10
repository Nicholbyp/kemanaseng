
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
  Plus,
} from 'lucide-react';
import Header from '@/components/Header';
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
      <main className="dashboard-loading">
        <Heart size={25} fill="#d9829e" color="#d9829e" />
        <p>Checking access...</p>
      </main>
    );
  }

  return (
    <main className="admin-dashboard">
      <section className="top-section admin-dashboard-top">
        <Header onLogout={handleLogout} />
      </section>

      <div className="dashboard-content">
        <section className="dashboard-welcome">
          <p className="dashboard-eyebrow">KEMANASENG ADMIN</p>
          <h1>Welcome back, cupleking <span>♡</span></h1>
          <p className="dashboard-description">
            Manage your little collection of memories.
          </p>
        </section>

        <section className="dashboard-collection">
          <div className="dashboard-section-heading">
            <div>
              <h2>Your Collection</h2>
              <p>A little overview of your items</p>
            </div>

            <span className="dashboard-count">
              {counts.all} items
            </span>
          </div>

          {error && (
            <p className="dashboard-error">
              Failed to load statistics: {error}
            </p>
          )}

          <div className="dashboard-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article className="dashboard-stat-card" key={stat.label}>
                  <div
                    className="dashboard-stat-icon"
                    style={{
                      color: stat.color,
                      background: stat.background,
                    }}
                  >
                    <Icon size={19} />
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
      </div>

      <nav className="dashboard-bottom-nav">
        <Link href="/admin/items" className="dashboard-add-button">
          <Plus size={18} />
          <span>Add Collection</span>
        </Link>
      </nav>

      <style jsx>{`
        .admin-dashboard {
          min-height: 100vh;
          padding-bottom: 100px;
          background: #faf8f8;
          color: #17243c;
          font-family: 'Plus Jakarta Sans', sans-serif;
        }

        .admin-dashboard-top {
          padding-bottom: 0;
        }

        .dashboard-content {
          width: min(100% - 40px, 1000px);
          margin: 0 auto;
          padding: 55px 0 35px;
        }

        .dashboard-welcome {
          margin-bottom: 42px;
        }

        .dashboard-eyebrow {
          margin: 0 0 10px;
          color: #d9829e;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .dashboard-welcome h1 {
          margin: 0;
          color: #17243c;
          font-size: clamp(25px, 4vw, 33px);
          font-weight: 800;
          letter-spacing: -1px;
        }

        .dashboard-welcome h1 span {
          color: #d9829e;
        }

        .dashboard-description {
          margin: 10px 0 0;
          color: #9297a1;
          font-size: 13px;
        }

        .dashboard-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 18px;
        }

        .dashboard-section-heading h2 {
          margin: 0;
          color: #17243c;
          font-size: 19px;
          font-weight: 800;
        }

        .dashboard-section-heading p {
          margin: 5px 0 0;
          color: #9297a1;
          font-size: 11px;
        }

        .dashboard-count {
          padding: 7px 12px;
          border-radius: 20px;
          background: #f7e9ee;
          color: #bd718c;
          font-size: 10px;
          font-weight: 700;
        }

        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .dashboard-stat-card {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
          padding: 19px;
          border: 1px solid #f0e9ec;
          border-radius: 16px;
          background: white;
        }

        .dashboard-stat-icon {
          display: grid;
          flex-shrink: 0;
          width: 42px;
          height: 42px;
          place-items: center;
          border-radius: 13px;
        }

        .dashboard-stat-card p {
          margin: 0 0 5px;
          color: #9297a1;
          font-size: 11px;
        }

        .dashboard-stat-card strong {
          color: #17243c;
          font-size: 24px;
          font-weight: 800;
        }

        .dashboard-error {
          margin: 0 0 15px;
          color: #b42318;
          font-size: 12px;
        }

        .dashboard-bottom-nav {
  position: fixed;
  z-index: 50;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  justify-content: center;
  padding: 13px 20px calc(13px + env(safe-area-inset-bottom));
  background: linear-gradient(135deg, #17243c, #263b5d);
  box-shadow: 0 -5px 20px rgba(23, 36, 60, 0.15);
}

       .dashboard-add-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-width: 210px;
  padding: 13px 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  background: #344d73 !important;
  color: #ffffff !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.3px;
  text-decoration: none !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.25s ease;
}

:global(a.dashboard-add-button),
:global(a.dashboard-add-button:link),
:global(a.dashboard-add-button:visited),
:global(a.dashboard-add-button:hover),
:global(a.dashboard-add-button:active) {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 9px;
  min-width: 210px;
  padding: 13px 24px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 12px;
  background: #344d73 !important;
  color: #ffffff !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 0.3px;
  text-decoration: none !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.25s ease;
}

:global(a.dashboard-add-button span) {
  color: #ffffff !important;
  font-family: 'Plus Jakarta Sans', sans-serif !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  text-decoration: none !important;
}

:global(a.dashboard-add-button svg) {
  color: #ffffff !important;
  stroke: #ffffff !important;
}

:global(a.dashboard-add-button:hover) {
  background: #49658e !important;
  transform: translateY(-2px);
}

:global(a.dashboard-add-button:active) {
  transform: translateY(0);
}

        .dashboard-loading {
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

        .dashboard-loading p {
          margin: 0;
          color: #9297a1;
          font-size: 13px;
        }

        @media (max-width: 760px) {
          .dashboard-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 480px) {
          .dashboard-content {
            width: calc(100% - 32px);
            padding-top: 38px;
          }

          .dashboard-welcome {
            margin-bottom: 32px;
          }

          .dashboard-welcome h1 {
            font-size: 25px;
          }

          .dashboard-description {
            font-size: 11px;
          }

          .dashboard-stat-card {
            gap: 10px;
            padding: 14px 12px;
          }

          .dashboard-stat-icon {
            width: 36px;
            height: 36px;
          }

          .dashboard-stat-card p {
            font-size: 10px;
          }

          .dashboard-stat-card strong {
            font-size: 21px;
          }
        }
      `}</style>
    </main>
  );
}
