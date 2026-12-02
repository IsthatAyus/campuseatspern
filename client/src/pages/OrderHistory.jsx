import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, getUserOrders } from '../lib/api';
import Navbar from '../components/Navbar';

export default function OrderHistory() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const userData = await getCurrentUser(token);
        setUser(userData);

        const ordersData = await getUserOrders(token);
        setOrders(ordersData || []);

        if (location.state?.success) {
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, location]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-tertiary-container text-on-tertiary-fixed-variant';
      case 'confirmed':
        return 'bg-primary-container text-on-primary-container';
      case 'preparing':
        return 'bg-secondary-container text-on-secondary-container';
      case 'ready':
        return 'bg-primary text-on-primary';
      case 'completed':
        return 'bg-surface-container-high text-on-surface-variant';
      case 'cancelled':
        return 'bg-error-container text-on-error-container';
      default:
        return 'bg-surface-container text-on-surface-variant';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return 'schedule';
      case 'confirmed':
        return 'check_circle';
      case 'preparing':
        return 'local_fire_department';
      case 'ready':
        return 'done_all';
      case 'completed':
        return 'verified';
      case 'cancelled':
        return 'cancel';
      default:
        return 'info';
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  return (
    <Navbar
      activePath="/orders"
      userRole={user?.role || 'student'}
      sidebarFooter={
        <div className="rounded-lg border border-outline-variant/70 bg-white p-4">
          <p className="text-sm font-semibold text-on-surface">{user?.full_name || 'Student'}</p>
          <p className="text-xs text-on-surface-variant">Student ID: {user?.id ?? '-'}</p>
          <p className="mt-2 text-xs text-on-surface-variant">Total Orders: {orders.length}</p>
        </div>
      }
      desktopHeader={
        <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-outline-variant/70 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-4">
            <span className="font-display text-2xl font-semibold text-on-surface">Orders</span>
          </div>
          <div className="hidden flex-col items-end md:flex">
            <span className="text-xs text-on-surface-variant">Total Orders</span>
            <span className="text-sm font-bold text-primary">{orders.length}</span>
          </div>
        </header>
      }
    >
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-6 sm:px-8 lg:px-10">
        {showSuccess && (
          <div role="status" className="flex items-center gap-3 rounded-lg border border-primary/25 bg-primary-container/60 p-4">
            <span className="material-symbols-outlined text-primary">check_circle</span>
            <p className="text-sm font-semibold text-on-primary-container">Order placed successfully.</p>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-outline-variant/70 bg-white py-16">
            <span className="material-symbols-outlined text-6xl text-on-surface-variant/30 mb-4">receipt_long</span>
            <h2 className="mb-2 font-display text-2xl font-semibold text-on-surface">No orders yet</h2>
            <p className="text-on-surface-variant mb-6">Start ordering your favorite meals!</p>
            <button
              onClick={() => navigate('/menu')}
              className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90"
            >
              Browse Menu
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg border border-outline-variant/70 bg-white p-5 transition-colors hover:border-primary/40"
              >
                <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-on-surface">
                      Order #{order.id}
                    </h3>
                    <p className="text-xs text-on-surface-variant">
                      {new Date(order.created_at).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold capitalize ${getStatusColor(order.status)}`}>
                      <span className="material-symbols-outlined text-sm">{getStatusIcon(order.status)}</span>
                      {order.status}
                    </span>
                    <span className="font-bold text-primary">रू {parseFloat(order.total_amount).toFixed(2)}</span>
                  </div>
                </div>

                <div className="mb-4 border-t border-outline-variant/20 pt-4">
                  <h4 className="mb-3 text-sm font-semibold text-on-surface-variant">
                    From {order.restaurant_name}
                  </h4>
                  <div className="space-y-2">
                    {order.items && order.items.length > 0 && order.items[0].name ? (
                      order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span className="text-on-surface">
                            {item.name} x {item.quantity}
                          </span>
                          <span className="font-semibold text-on-surface">
                            रू {(item.unit_price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-on-surface-variant">No items details available</p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end border-t border-outline-variant/70 pt-4">
                  <button
                    onClick={() => navigate('/menu')}
                    className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary/90"
                  >
                    Reorder
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Navbar>
  );
}
