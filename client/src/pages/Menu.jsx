import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser, getPublicMenu } from '../lib/api';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';

export default function Menu() {
  const [user, setUser]           = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [menuError, setMenuError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [addedItems, setAddedItems] = useState({});
  const { addToCart, getCartCount } = useCart();
  const navigate = useNavigate();

  const balance   = Number(user?.balance ?? 0);
  const cartCount = getCartCount();

  // Categories derived dynamically from DB — grouped by restaurant name
  const categories = useMemo(() => {
    const unique = [...new Set(menuItems.map(i => i.restaurant_name))];
    return ['All Items', ...unique];
  }, [menuItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All Items') return menuItems;
    return menuItems.filter(i => i.restaurant_name === activeCategory);
  }, [activeCategory, menuItems]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/login'); return; }

    const init = async () => {
      // Auth check
      try {
        const userData = await getCurrentUser(token);
        setUser(userData);
      } catch {
        localStorage.removeItem('token');
        navigate('/login');
        return;
      }

      // Menu fetch — separate so auth errors don't swallow menu errors
      try {
        const items = await getPublicMenu();
        setMenuItems(items);
      } catch {
        setMenuError('Failed to load menu. Please refresh.');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [navigate]);

  const addToTray = (item) => {
    addToCart({
      id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      description: item.description,
      restaurant_id: item.restaurant_id,
      restaurant_name: item.restaurant_name,
    });
    setAddedItems(prev => ({ ...prev, [item.id]: true }));
    setTimeout(() => setAddedItems(prev => ({ ...prev, [item.id]: false })), 1500);
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <Navbar
      activePath="/menu"
      userRole={user?.role || 'student'}
      sidebarFooter={
        <div className="rounded-lg border border-outline-variant/70 bg-white p-4">
          <p className="text-sm font-semibold text-on-surface">{user?.full_name || 'Student'}</p>
          <p className="text-xs text-on-surface-variant">Student ID: {user?.id ?? '-'}</p>
          <p className="mt-2 text-xs font-semibold text-primary">रू {balance.toFixed(2)}</p>
        </div>
      }
      desktopHeader={
        <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-outline-variant/70 bg-white/95 px-5 backdrop-blur sm:px-8">
          <span className="font-display text-2xl font-semibold text-on-surface">Menu</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ''}`}
              onClick={() => navigate('/cart')}
              className="relative flex h-10 w-10 items-center justify-center rounded-md border border-outline-variant/70 text-on-surface-variant transition-colors hover:bg-surface-container-high"
            >
              <span className="material-symbols-outlined text-[21px]">shopping_basket</span>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <div className="hidden flex-col items-end md:flex">
              <span className="text-xs text-on-surface-variant">Wallet Balance</span>
              <span className="text-sm font-bold text-primary">रू {balance.toFixed(2)}</span>
            </div>
          </div>
        </header>
      }
      mobileNav={
        <button
          onClick={() => navigate('/cart')}
          aria-label={`Open cart${cartCount ? `, ${cartCount} items` : ''}`}
          className="fixed bottom-20 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-white shadow-lg transition-colors hover:bg-primary/90 md:hidden"
        >
          <span className="material-symbols-outlined">shopping_basket</span>
        </button>
      }
      onOrders={() => navigate('/orders')}
      onProfile={() => navigate('/profile')}
    >
      {/* Category filter — dynamic from DB */}
      <div className="sticky top-[68px] z-30 flex items-center gap-2 overflow-x-auto whitespace-nowrap border-b border-outline-variant/70 bg-background/95 px-5 py-3 backdrop-blur-sm sm:px-8">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
              activeCategory === cat
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:bg-primary-container hover:text-on-primary-container'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <section className="mx-auto max-w-7xl space-y-7 px-5 py-6 sm:px-8 lg:px-10">

        {/* Error state */}
        {menuError && (
          <div className="rounded-xl bg-error-container p-4 text-sm text-on-error-container">
            {menuError}
          </div>
        )}

        {/* Empty state */}
        {!menuError && filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="material-symbols-outlined mb-4 text-6xl text-primary/30">
              restaurant_menu
            </span>
            <p className="text-lg font-semibold text-on-surface-variant">No items available right now</p>
            <p className="mt-1 text-sm text-on-surface-variant/60">
              The canteen hasn't added any items yet. Check back later.
            </p>
          </div>
        )}

        {/* Menu grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="group overflow-hidden rounded-lg border border-outline-variant/70 bg-white transition-colors hover:border-primary/40"
            >
              {/* Image placeholder — no image field in DB */}
              <div className="relative flex h-40 items-center justify-center bg-primary-container">
                <span className="material-symbols-outlined text-6xl text-primary/35">lunch_dining</span>
                <span className="absolute right-3 top-3 rounded-md bg-white px-3 py-1 text-sm font-semibold text-primary">
                  रू {parseFloat(item.price).toFixed(0)}
                </span>
              </div>

              <div className="p-4">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-on-surface">{item.name}</h3>
                </div>
                <p className="text-xs text-on-surface-variant">
                  {item.description || 'No description available'}
                </p>
                <p className="mt-2 text-xs font-medium text-secondary">
                  {item.restaurant_name}
                </p>

                <button
                  onClick={() => addToTray(item)}
                  className={`mt-4 flex w-full items-center justify-center gap-2 rounded-md py-2.5 text-sm font-semibold transition-colors ${
                    addedItems[item.id]
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-primary text-white hover:bg-primary/90'
                  }`}
                >
                  {addedItems[item.id] ? (
                    <><span className="material-symbols-outlined text-[18px]">check_circle</span> Added!</>
                  ) : (
                    <><span className="material-symbols-outlined text-[18px]">add_shopping_cart</span> Add to cart</>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </Navbar>
  );
}