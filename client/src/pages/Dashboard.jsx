import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentUser, getDashboardData } from '../lib/api';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [weeklySpending, setWeeklySpending] = useState([]);
  const [favoriteItems, setFavoriteItems] = useState([]);
  const [recommendedItems, setRecommendedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const balance = Number(user?.balance ?? 0);
  const canReorder = favoriteItems.length > 0;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const load = async () => {
      try {
        const [userData, dashboardData] = await Promise.all([
          getCurrentUser(token),
          getDashboardData(token),
        ]);

        setUser(userData);
        setWeeklySpending(dashboardData.weeklySpending || []);
        setFavoriteItems(dashboardData.favorites || []);
        setRecommendedItems(dashboardData.recommended || []);
      } catch (err) {
        // Auth failures should log the user out; other failures shouldn't
        // nuke their session, just show an inline error.
        if (err.message?.includes('401') || err.message?.includes('token')) {
          localStorage.removeItem('token');
          navigate('/login');
        } else {
          setError('Could not load your dashboard right now.');
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [navigate]);

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <Navbar
      activePath="/dashboard"
      userRole={user?.role || 'student'}
      sidebarFooter={
        <div className="rounded-lg border border-outline-variant/70 bg-white p-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs font-medium text-on-surface-variant">Wallet balance</span>
            <span className="material-symbols-outlined text-[18px] text-primary">account_balance_wallet</span>
          </div>
          <div className="font-display text-2xl font-semibold text-on-surface">रू {balance.toFixed(2)}</div>
        </div>
      }
      desktopHeader={
          <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-outline-variant/70 bg-white/95 px-5 backdrop-blur sm:px-8">
            <p className="text-sm font-medium text-on-surface-variant">Student workspace</p>
            <Link to="/menu" className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90">
              <span className="material-symbols-outlined text-[18px]">restaurant_menu</span>
              Browse menu
            </Link>
        </header>
      }
    >
        <div className="mx-auto max-w-7xl space-y-8 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        {error && (
          <div className="rounded-xl border border-error/30 bg-error-container/40 p-4 text-sm text-on-error-container">
            {error}
          </div>
        )}

        <section className="flex flex-col gap-2 border-b border-outline-variant/70 pb-6">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-secondary">Your campus table</p>
          <h1 className="font-display text-3xl font-semibold text-on-surface sm:text-4xl">Namaste, {user?.full_name || 'Student'}</h1>
          <p className="max-w-xl text-sm text-on-surface-variant">Your balance, recent spending, and familiar orders in one place.</p>
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex min-h-[220px] flex-col justify-between rounded-lg bg-[#174534] p-6 text-white lg:col-span-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-white/70">Campus wallet</p>
              <h2 className="mt-3 font-display text-4xl font-semibold">रू {balance.toFixed(2)}</h2>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/menu" className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-[#174534] transition-colors hover:bg-white/90">Order food</Link>
              <Link to="/orders" className="text-sm font-medium text-white/80 underline-offset-4 hover:text-white hover:underline">Order history</Link>
            </div>
          </div>

          <div className="flex min-h-[220px] flex-col rounded-lg border border-outline-variant/70 bg-white p-5 sm:p-6 lg:col-span-8">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-semibold">Weekly spending</h3>
                <p className="mt-1 text-xs text-on-surface-variant">Your last seven days</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-xs text-on-surface-variant">Food</span>
              </div>
            </div>

            {weeklySpending.length === 0 || weeklySpending.every((entry) => entry.amount === 0) ? (
              <div className="flex flex-grow items-center justify-center text-sm text-on-surface-variant">
                No orders in the last 7 days yet.
              </div>
            ) : (
              <div
                role="img"
                aria-label={`Food spending over the last seven days: ${weeklySpending.map((entry) => `${entry.day} ${entry.value}`).join(', ')}`}
                className="relative flex h-36 items-end justify-between gap-3 px-1 pt-2"
              >
                <div className="pointer-events-none absolute inset-x-0 top-1/4 border-t border-outline-variant/60" />
                <div className="pointer-events-none absolute inset-x-0 top-2/4 border-t border-outline-variant/60" />
                <div className="pointer-events-none absolute inset-x-0 top-3/4 border-t border-outline-variant/60" />
                {weeklySpending.map((entry) => (
                  <div key={entry.day} className="flex flex-1 flex-col items-center gap-2">
                    <div
                      title={`${entry.day}: ${entry.value}`}
                      className={`group relative z-10 w-full rounded-t-sm transition-colors ${
                        entry.amount === 0
                          ? 'bg-outline-variant'
                          : entry.active
                            ? 'bg-primary'
                            : 'bg-primary/35 hover:bg-primary/60'
                      }`}
                      style={{ height: `${entry.amount === 0 ? 1 : Math.max(entry.heightPct, 6)}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 rounded bg-inverse-surface px-2 py-1 text-xs text-inverse-on-surface opacity-0 transition-opacity group-hover:opacity-100">
                        {entry.value}
                      </div>
                    </div>
                    <span className="text-xs text-on-surface-variant">{entry.day}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {canReorder ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-secondary">Made familiar</p>
                <h3 className="mt-1 font-display text-2xl font-semibold">Your regulars</h3>
              </div>
              <Link className="text-sm font-semibold text-primary hover:underline" to="/menu">See full menu</Link>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {favoriteItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-lg border border-outline-variant/70 bg-white p-4 transition-colors hover:border-primary/40"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-md bg-surface-container">
                    {item.image ? (
                      <img alt={item.name} className="h-full w-full object-cover" src={item.image} />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-on-surface-variant">
                        <span className="material-symbols-outlined">restaurant</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-grow">
                    <h4 className="font-display text-lg font-semibold">{item.name}</h4>
                    <p className="text-xs text-on-surface-variant">{item.note}</p>
                    <div className="mt-1 text-sm font-semibold text-primary">{item.price}</div>
                  </div>
                  <Link
                    to="/menu"
                    aria-label={`Find ${item.name} in the menu`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary-container text-on-primary-container transition-colors hover:bg-primary/20"
                  >
                    <span className="material-symbols-outlined">arrow_outward</span>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-lg border border-outline-variant bg-white p-6">
            <h3 className="font-display text-xl font-semibold text-on-surface">Your regulars will show up here</h3>
            <p className="mt-2 text-sm text-on-surface-variant">
              Place an order and your most-ordered dishes will be easy to find next time.
            </p>
          </section>
        )}

        <section className="space-y-4 pb-16">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-secondary">Popular around campus</p>
              <h3 className="mt-1 font-display text-2xl font-semibold">Recommended for you</h3>
            </div>
            <Link to="/menu" className="text-sm font-semibold text-primary hover:underline">Browse menu</Link>
          </div>

          {recommendedItems.length === 0 ? (
            <div className="rounded-lg border border-outline-variant/70 bg-white p-6 text-sm text-on-surface-variant">
              No recommendations yet — check back once more orders come in.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {recommendedItems.map((item) => (
                <Link
                  to="/menu"
                  key={item.id}
                  className="group flex min-h-36 flex-col justify-between rounded-lg border border-outline-variant/70 bg-white p-4 transition-colors hover:border-primary/50 hover:bg-surface-container-low focus-visible:outline-primary"
                >
                  <div>
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h4 className="font-display text-lg font-semibold leading-snug">{item.name}</h4>
                      <span className="shrink-0 text-sm font-semibold text-primary">{item.price}</span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-on-surface-variant">{item.subtitle}</p>
                    {item.orderCount > 0 && (
                      <p className="mt-3 text-xs text-on-surface-variant">
                        Popular · {item.orderCount} orders this month
                      </p>
                    )}
                  </div>
                  <span className="mt-4 flex items-center gap-1 text-xs font-semibold text-primary">
                    Browse menu
                    <span className="material-symbols-outlined text-base transition-transform group-hover:translate-x-0.5">arrow_forward</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </Navbar>
  );
}