import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { getCurrentUser, placeOrder } from '../lib/api';
import Navbar from '../components/Navbar';
import { groupCartItemsByRestaurant } from '../lib/cartOrders';

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, getTotalPrice } = useCart();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const total = getTotalPrice();
  const balance = Number(user?.balance ?? 0);
  const canCheckout = balance >= total && cartItems.length > 0;
  const restaurantCount = new Set(cartItems.map((item) => item.restaurant_id)).size;

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser(token);
        setUser(userData);
      } catch {
        localStorage.removeItem('token');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate]);

  const handleCheckout = async () => {
    if (!canCheckout) return;
    
    setPlacing(true);
    setError('');

    const placedRestaurants = [];
    try {
      const token = localStorage.getItem('token');
      const groups = groupCartItemsByRestaurant(cartItems);
      for (const { restaurantId, items, total: restaurantTotal } of groups) {
        const orderItems = items.map((item) => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
          unit_price: item.price,
        }));
        await placeOrder(token, restaurantId, orderItems, restaurantTotal);
        placedRestaurants.push(items[0].restaurant_name || 'a canteen');
        items.forEach((item) => removeFromCart(item.menu_item_id));
      }

      clearCart();
      navigate('/orders', { state: { success: true } });
    } catch (err) {
      setError(
        placedRestaurants.length
          ? `Order placed for ${placedRestaurants.join(', ')}. Remaining items are still in your cart. ${err.message || ''}`
          : err.message || 'Failed to place order'
      );
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <Navbar
      activePath="/cart"
      userRole={user?.role || 'student'}
      sidebarFooter={
        <div className="rounded-lg border border-outline-variant/70 bg-white p-4">
          <p className="text-sm font-semibold text-on-surface">{user?.full_name || 'Student'}</p>
          <p className="text-xs text-on-surface-variant">Student ID: {user?.id ?? '-'}</p>
          <p className="mt-2 text-xs text-on-surface-variant">Balance: रू {balance.toFixed(2)}</p>
        </div>
      }
      desktopHeader={
        <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-outline-variant/70 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <span className="font-display text-2xl font-semibold text-on-surface">Your cart</span>
          </div>
          <div className="hidden flex-col items-end md:flex">
            <span className="text-xs text-on-surface-variant">Total Items</span>
            <span className="text-sm font-bold text-primary">{cartItems.length}</span>
          </div>
        </header>
      }
    >
      <div className="mx-auto max-w-7xl space-y-7 px-5 py-6 sm:px-8 lg:px-10">
        {error && (
          <div className="rounded-lg border border-error bg-error-container/10 p-4">
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-outline-variant/70 bg-white px-5 py-16 text-center">
            <span className="material-symbols-outlined text-6xl text-on-surface-variant/30 mb-4">shopping_cart</span>
            <h2 className="text-2xl font-bold text-on-surface mb-2">Your cart is empty</h2>
            <p className="text-on-surface-variant mb-6">Start adding delicious items from the menu!</p>
            <button
              onClick={() => navigate('/menu')}
              className="rounded-md bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary/90"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-5 lg:col-span-2">
              {restaurantCount > 1 && (
                <p className="rounded-md border border-outline-variant/70 bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">
                  Your cart has items from {restaurantCount} canteens. Each canteen will receive a separate order.
                </p>
              )}
              {cartItems.map((item) => (
                <div
                  key={item.menu_item_id}
                  className="flex gap-4 rounded-lg border border-outline-variant/70 bg-white p-4"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md bg-primary-container sm:h-24 sm:w-24">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-primary/40" aria-hidden="true">lunch_dining</span>
                    )}
                  </div>

                  <div className="flex-grow">
                    <h3 className="font-bold text-on-surface">{item.name}</h3>
                    <p className="text-xs text-on-surface-variant">{item.description}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-bold text-primary">रू {item.price}</span>
                      <div className="flex items-center gap-2 rounded-lg bg-surface-container-high p-1">
                        <button
                          onClick={() => updateQuantity(item.menu_item_id, item.quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">remove</span>
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.menu_item_id, item.quantity + 1)}
                          className="flex h-8 w-8 items-center justify-center rounded hover:bg-surface-container transition-colors"
                        >
                          <span className="material-symbols-outlined text-sm">add</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.menu_item_id)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-error/10 hover:text-error"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              ))}
            </div>

              <div className="h-fit rounded-lg border border-outline-variant/70 bg-white p-5 lg:sticky lg:top-24">
              <h3 className="mb-4 font-display text-lg font-semibold text-on-surface">Order summary</h3>

              <div className="mb-4 space-y-2 border-b border-outline-variant/20 pb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Subtotal</span>
                  <span className="font-semibold text-on-surface">रू {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-on-surface-variant">Delivery</span>
                  <span className="font-semibold text-on-surface">Free</span>
                </div>
              </div>

              <div className="mb-6 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-primary">रू {total.toFixed(2)}</span>
              </div>

              <div className="mb-4 rounded-lg bg-primary/10 p-3">
                <p className="text-xs text-on-surface-variant mb-1">Available Balance</p>
                <p className="text-lg font-bold text-primary">रू {balance.toFixed(2)}</p>
              </div>

              {balance < total && (
                <div className="mb-4 rounded-lg border border-error/20 bg-error/10 p-3">
                  <p className="text-xs text-error">
                    Insufficient balance. Need रू {(total - balance).toFixed(2)} more
                  </p>
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={!canCheckout || placing}
                className={`w-full rounded-md py-3 font-semibold transition-colors ${
                  canCheckout && !placing
                    ? 'bg-primary text-white hover:bg-primary/90'
                    : 'cursor-not-allowed bg-surface-container text-on-surface-variant/40'
                }`}
              >
                {placing ? 'Placing Order...' : 'Checkout'}
              </button>
            </div>
          </div>
        )}
      </div>
    </Navbar>
  );
}
