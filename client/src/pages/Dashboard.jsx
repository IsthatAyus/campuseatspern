import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
        <div className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-4 shadow-sm">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-xs text-on-surface-variant">Credit Balance</span>
            <span className="material-symbols-outlined text-[18px] text-primary">account_balance_wallet</span>
          </div>
          <div className="text-2xl font-bold text-primary">रू {balance.toFixed(2)}</div>
        </div>
      }
      desktopHeader={
        <header className="sticky top-0 z-40 flex h-20 items-center justify-between gap-4 bg-surface-bright/80 px-4 shadow-sm backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex w-full max-w-xl items-center gap-4">
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
              <input
                className="h-10 w-full rounded-full border-none bg-surface-container-high pl-11 pr-4 text-base focus:ring-2 focus:ring-primary/20"
                placeholder="Search for momos, thali, or beverages..."
                type="text"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high">
              <span className="material-symbols-outlined">notifications</span>
            </button>
          </div>
        </header>
      }
      mobileNav={
        <button className="fixed right-6 bottom-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-2xl transition-all hover:scale-110 active:scale-95 md:hidden">
          <span className="material-symbols-outlined">restaurant</span>
        </button>
      }
      onOrders={() => {}}
      onProfile={() => {}}
    >
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

        {error && (
          <div className="rounded-xl border border-error/30 bg-error-container/40 p-4 text-sm text-on-error-container">
            {error}
          </div>
        )}

        <section className="space-y-2">
          <div className="flex flex-col">
            <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl">Namaste, {user?.full_name || 'Student'}</h1>
            <p className="text-lg text-on-surface-variant">Ready for your favorite Himalayan flavors today?</p>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="relative flex h-[240px] flex-col justify-between overflow-hidden rounded-2xl bg-primary p-6 text-on-primary shadow-lg lg:col-span-4">

            <div className="z-10">
              <p className="text-xs uppercase tracking-widest opacity-90">Campus Credit Balance</p>
              <h2 className="mt-2 text-5xl font-bold">रू {balance.toFixed(2)}</h2>
            </div>
            <div className="z-10 flex gap-2">
              <button className="rounded-xl bg-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm transition-colors hover:bg-white/30">
                Top Up
              </button>
              <button className="rounded-xl bg-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm transition-colors hover:bg-white/30">
                History
              </button>
            </div>
            <div className="absolute -right-10 -bottom-10 rotate-12 opacity-20">
              <span className="material-symbols-outlined text-[200px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                payments
              </span>
            </div>
          </div>

          <div className="flex h-[240px] flex-col rounded-2xl border border-outline-variant/10 bg-white p-6 shadow-md lg:col-span-8">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-semibold">Weekly Spending</h3>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-xs text-on-surface-variant">Food &amp; Beverage</span>
              </div>
            </div>

            {weeklySpending.length === 0 ? (
              <div className="flex flex-grow items-center justify-center text-sm text-on-surface-variant">
                No orders in the last 7 days yet.
              </div>
            ) : (
              <div className="flex flex-grow items-end justify-between gap-4 px-1">
                {weeklySpending.map((entry) => (
                  <div key={entry.day} className="flex flex-1 flex-col items-center gap-2">
                    <div
                      className={`group relative w-full rounded-t-lg ${entry.active ? 'bg-primary' : 'bg-surface-container hover:bg-primary/20'} transition-colors`}
                      style={{ height: `${Math.max(entry.heightPct, 4)}%` }}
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
              <h3 className="text-xl font-semibold">Quick Re-order</h3>
              <a className="text-sm font-semibold text-primary hover:underline" href="#">
                View All Favorites
              </a>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {favoriteItems.map((item) => (
                <div
                  key={item.id}
                  className="flex cursor-pointer items-center gap-4 rounded-2xl border border-outline-variant/10 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="h-20 w-20 overflow-hidden rounded-xl bg-surface-variant">
                    {item.image ? (
                      <img alt={item.name} className="h-full w-full object-cover" src={item.image} />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-on-surface-variant">
                        <span className="material-symbols-outlined">restaurant</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-grow">
                    <h4 className="text-lg font-semibold">{item.name}</h4>
                    <p className="text-xs text-on-surface-variant">{item.note}</p>
                    <div className="mt-1 text-sm font-semibold text-primary">{item.price}</div>
                  </div>
                  <button
                    disabled={!item.isAvailable}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-on-primary-container transition-all hover:opacity-80 active:scale-95 disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined">add_shopping_cart</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-outline-variant bg-white p-6 text-center shadow-sm">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
              <span className="material-symbols-outlined">history</span>
            </div>
            <h3 className="text-xl font-semibold text-on-surface">Re-order unlocks after your first order</h3>
            <p className="mt-2 text-sm text-on-surface-variant">
              Once you place an order, your recent favorites will appear here for quick re-order.
            </p>
          </section>
        )}

        <section className="space-y-4 pb-16">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-semibold">Recommended for You</h3>
            <div className="flex gap-2">
              <button className="flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container-high">
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button className="flex h-8 w-8 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container-high">
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>

          {recommendedItems.length === 0 ? (
            <div className="rounded-2xl border border-outline-variant/10 bg-white p-6 text-center text-sm text-on-surface-variant shadow-sm">
              No recommendations yet — check back once more orders come in.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {recommendedItems.map((item) => (
                <div
                  key={item.id}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-outline-variant/10 bg-white shadow-sm transition-all hover:shadow-lg"
                >
                  <div className="relative h-48 bg-surface-variant">
                    {item.image ? (
                      <img
                        alt={item.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        src={item.image}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-on-surface-variant">
                        <span className="material-symbols-outlined text-4xl">restaurant</span>
                      </div>
                    )}
                    <div className="absolute top-3 right-3 rounded-full bg-white/90 px-2 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur-md">
                      {item.price}
                    </div>
                  </div>

                  <div className="space-y-2 p-4">
                    <h4 className="text-lg font-bold">{item.name}</h4>
                    <p className="text-xs text-on-surface-variant">{item.subtitle}</p>
                    {item.orderCount > 0 && (
                      <div className="pt-1">
                        <span className="rounded-full bg-secondary-container px-2 py-1 text-xs text-on-secondary-container">
                          Ordered {item.orderCount}x this month
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </Navbar>
  );
}