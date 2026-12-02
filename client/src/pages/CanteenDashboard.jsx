import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getCurrentUser,
  getCanteenRestaurant,
  getCanteenMenu,
  getCanteenOrders,
  addMenuItem,
  deleteMenuItem,
  updateMenuAvailability,
  updateOrderStatus,
  addStudentBalance
} from '../lib/api';
import Navbar from '../components/Navbar';

export default function CanteenDashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(null);
  const [activeTab, setActiveTab] = useState('menu');
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states
  const [newItem, setNewItem] = useState({ name: '', description: '', price: '' });
  const [studentEmail, setStudentEmail] = useState('');
  const [balanceAmount, setBalanceAmount] = useState('');

  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const userData = await getCurrentUser(token);
        if (userData.role !== 'canteen') {
          navigate('/dashboard');
          return;
        }
        setUser(userData);

        const restaurantData = await getCanteenRestaurant(token);
        setRestaurant(restaurantData);

        const menuData = await getCanteenMenu(token);
        setMenu(menuData);

        const ordersData = await getCanteenOrders(token);
        setOrders(ordersData);
      } catch (err) {
        console.error(err);
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, token]);

  const handleAddMenuItem = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!newItem.name || !newItem.price) {
      setError('Name and price are required');
      return;
    }

    try {
      const item = await addMenuItem(token, newItem.name, newItem.description, parseFloat(newItem.price));
      setMenu([...menu, item]);
      setNewItem({ name: '', description: '', price: '' });
      setSuccess('Menu item added successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteMenuItem = async (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteMenuItem(token, id);
        setMenu(menu.filter((item) => item.id !== id));
        setSuccess('Menu item removed from the active menu.');
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const handleToggleAvailability = async (id, current) => {
    try {
      const updated = await updateMenuAvailability(token, id, !current);
      setMenu(menu.map((item) => (item.id === id ? updated : item)));
      setSuccess(`Item marked as ${!current ? 'available' : 'sold out'}`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(token, orderId, newStatus);
      const updatedOrders = orders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      );
      setOrders(updatedOrders);
      setSuccess(`Order status updated to ${newStatus}`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddStudentBalance = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!studentEmail || !balanceAmount) {
      setError('Email and amount are required');
      return;
    }

    try {
      const result = await addStudentBalance(token, studentEmail, parseFloat(balanceAmount));
      setSuccess(`Added रू ${balanceAmount} to ${result.full_name}'s account`);
      setStudentEmail('');
      setBalanceAmount('');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;

  const statusColors = {
    pending: 'bg-tertiary-container text-on-tertiary-container',
    confirmed: 'bg-primary-container text-on-primary-container',
    preparing: 'bg-secondary-container text-on-secondary-container',
    ready: 'bg-primary text-on-primary',
    completed: 'bg-surface-container-high text-on-surface-variant',
    cancelled: 'bg-error-container text-on-error-container'
  };
  const openOrders = orders.filter((order) => !['completed', 'cancelled'].includes(order.status)).length;
  const availableItems = menu.filter((item) => item.is_available).length;

  return (
    <Navbar
      activePath="/canteen"
      userRole={user?.role || 'canteen'}
      sidebarFooter={
        <div className="rounded-lg border border-outline-variant/70 bg-surface-container-low p-4">
          <p className="text-sm font-semibold text-on-surface">{user?.full_name || 'Canteen'}</p>
          <p className="text-xs text-on-surface-variant">{restaurant?.name || 'Canteen Staff'}</p>
          <p className="mt-2 text-xs text-on-surface-variant">{restaurant?.location || 'Location'}</p>
        </div>
      }
      desktopHeader={
        <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between gap-4 border-b border-outline-variant/70 bg-white/95 px-5 backdrop-blur sm:px-8">
          <div>
            <p className="text-xs font-medium text-on-surface-variant">CampusEats · Food service</p>
            <h1 className="mt-0.5 font-display text-xl font-semibold text-on-surface">Canteen manager</h1>
          </div>
        </header>
      }
    >
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: 'Open orders', value: openOrders, icon: 'receipt_long' },
            { label: 'Available items', value: availableItems, icon: 'restaurant_menu' },
            { label: 'Menu items', value: menu.length, icon: 'menu_book' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="rounded-lg border border-outline-variant/70 bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-on-surface-variant sm:text-sm">{label}</p>
                <span className="material-symbols-outlined text-xl text-primary/70">{icon}</span>
              </div>
              <p className="font-display text-2xl font-semibold leading-none text-on-surface">{value}</p>
            </div>
          ))}
        </section>

        {error && (
          <div role="alert" className="rounded-lg border border-error/25 bg-error-container/50 p-4">
            <p className="text-sm text-on-error-container">{error}</p>
          </div>
        )}
        {success && (
          <div role="status" className="rounded-lg border border-primary/25 bg-primary-container/60 p-4">
            <p className="text-sm text-on-primary-container">{success}</p>
          </div>
        )}

        <div role="tablist" aria-label="Canteen management sections" className="sticky top-[68px] z-30 flex gap-1 overflow-x-auto border-b border-outline-variant/70 bg-background/95 pt-1 backdrop-blur-sm">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'menu'}
            onClick={() => setActiveTab('menu')}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-primary ${
              activeTab === 'menu'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:border-outline hover:text-on-surface'
            }`}
          >
            Menu <span className="ml-1 text-xs opacity-70">{menu.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            onClick={() => setActiveTab('orders')}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-primary ${
              activeTab === 'orders'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:border-outline hover:text-on-surface'
            }`}
          >
            Orders <span className="ml-1 text-xs opacity-70">{openOrders}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'balance'}
            onClick={() => setActiveTab('balance')}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-primary ${
              activeTab === 'balance'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:border-outline hover:text-on-surface'
            }`}
          >
            Add Balance
          </button>
        </div>

        {/* Menu Management */}
        {activeTab === 'menu' && (
          <section className="space-y-8">
            {/* Add New Item Form */}
            <div className="rounded-lg border border-outline-variant/70 bg-white p-5 sm:p-6">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Menu management</p>
                <h2 className="mt-1 font-display text-xl font-semibold text-on-surface">Add a menu item</h2>
              </div>
              <form onSubmit={handleAddMenuItem} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label htmlFor="menu-item-name" className="text-sm font-medium text-on-surface-variant">Item name *</label>
                    <input
                      id="menu-item-name"
                      type="text"
                      value={newItem.name}
                      onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                      placeholder="e.g., Buff Momo"
                      className="mt-1 w-full rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="menu-item-price" className="text-sm font-medium text-on-surface-variant">Price (रू) *</label>
                    <input
                      id="menu-item-price"
                      type="number"
                      value={newItem.price}
                      onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                      placeholder="150"
                      step="0.01"
                      className="mt-1 w-full rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                  <div>
                    <label htmlFor="menu-item-description" className="text-sm font-medium text-on-surface-variant">Description</label>
                    <input
                      id="menu-item-description"
                      type="text"
                      value={newItem.description}
                      onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                      placeholder="Item description"
                      className="mt-1 w-full rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90"
                >
                  <span className="material-symbols-outlined mr-2 text-lg">add</span>
                  Add menu item
                </button>
              </form>
            </div>

            {/* Menu Items List */}
            <div className="space-y-4">
              <h2 className="font-display text-xl font-semibold text-on-surface">Current menu</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {menu.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-outline-variant bg-white p-8 text-center sm:col-span-2 lg:col-span-3">
                    <span className="material-symbols-outlined text-3xl text-on-surface-variant/70">restaurant_menu</span>
                    <p className="mt-2 text-sm font-medium text-on-surface">Your menu is empty</p>
                    <p className="mt-1 text-sm text-on-surface-variant">Add your first item using the form above.</p>
                  </div>
                ) : menu.map((item) => (
                  <div key={item.id} className="rounded-lg border border-outline-variant/70 bg-white p-4 transition-colors hover:border-primary/40">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-display text-lg font-semibold text-on-surface">{item.name}</h3>
                      <span className={`rounded-md px-2 py-1 text-xs font-semibold ${
                        item.is_available ? 'bg-primary-container text-on-primary-container' : 'bg-error-container text-on-error-container'
                      }`}>
                        {item.is_available ? 'Available' : 'Sold Out'}
                      </span>
                    </div>
                    <p className="mb-3 min-h-8 text-sm leading-relaxed text-on-surface-variant">{item.description || 'No description provided.'}</p>
                    <p className="mb-4 text-lg font-semibold text-primary">रू {parseFloat(item.price).toFixed(2)}</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleToggleAvailability(item.id, item.is_available)}
                        className="flex-1 rounded-md border border-outline-variant px-3 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low"
                      >
                        <span className="material-symbols-outlined inline mr-1 text-sm">
                          {item.is_available ? 'visibility_off' : 'visibility'}
                        </span>
                        {item.is_available ? 'Mark Sold Out' : 'Mark Available'}
                      </button>
                      <button
                        onClick={() => handleDeleteMenuItem(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="rounded-md border border-error/20 px-3 py-2 text-error transition-colors hover:bg-error-container"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Orders Management */}
        {activeTab === 'orders' && (
          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Kitchen queue</p>
              <h2 className="mt-1 font-display text-xl font-semibold text-on-surface">Order management</h2>
            </div>
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="rounded-lg border border-dashed border-outline-variant bg-white p-10 text-center">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant/70">receipt_long</span>
                  <p className="mt-2 text-sm font-medium text-on-surface">No orders yet</p>
                  <p className="mt-1 text-sm text-on-surface-variant">New orders will appear here when students check out.</p>
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="rounded-lg border border-outline-variant/70 bg-white p-4 sm:p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-bold text-on-surface">{order.full_name}</h3>
                        <p className="text-xs text-on-surface-variant">{order.email}</p>
                        <p className="text-xs text-on-surface-variant mt-1">Order ID: #{order.id}</p>
                      </div>
                      <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${statusColors[order.status] || statusColors.pending}`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Order Items */}
                    <div className="mb-4 rounded-md border border-outline-variant/60 bg-surface-container-low p-3">
                      <p className="text-xs font-semibold text-on-surface-variant mb-2">Items:</p>
                      <ul className="space-y-1">
                        {order.items && order.items.map((item, idx) => (
                          item && (
                            <li key={idx} className="text-sm text-on-surface">
                              {item.item} x{item.quantity} - रू {parseFloat(item.price).toFixed(2)}
                            </li>
                          )
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <p className="font-bold text-on-surface">Total: रू {parseFloat(order.total_amount).toFixed(2)}</p>
                      <p className="text-xs text-on-surface-variant">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>

                    {/* Status Update Buttons */}
                    <div className="flex gap-2 flex-wrap">
                      {['confirmed', 'preparing', 'ready', 'completed', 'cancelled'].map((status) => (
                        <button
                          key={status}
                          onClick={() => handleUpdateOrderStatus(order.id, status)}
                          disabled={order.status === status}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${
                            order.status === status
                              ? 'bg-primary text-on-primary cursor-default'
                              : 'border border-outline-variant bg-white text-on-surface-variant hover:bg-surface-container-low'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Add Balance */}
        {activeTab === 'balance' && (
          <section className="max-w-lg rounded-lg border border-outline-variant/70 bg-white p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-secondary">Student support</p>
            <h2 className="mb-5 mt-1 font-display text-xl font-semibold text-on-surface">Add balance to student</h2>
            <form onSubmit={handleAddStudentBalance} className="space-y-4">
              <div>
                <label htmlFor="student-email" className="text-sm font-medium text-on-surface-variant">Student email *</label>
                <input
                  id="student-email"
                  type="email"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="mt-1 w-full rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label htmlFor="student-balance-amount" className="text-sm font-medium text-on-surface-variant">Amount (रू) *</label>
                <input
                  id="student-balance-amount"
                  type="number"
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  placeholder="500"
                  step="0.01"
                  className="mt-1 w-full rounded-md border border-outline-variant bg-white px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary transition-colors hover:bg-primary/90"
              >
                <span className="material-symbols-outlined mr-2 inline">add_circle</span>
                Add Balance
              </button>
            </form>
          </section>
        )}
      </div>
    </Navbar>
  );
}
