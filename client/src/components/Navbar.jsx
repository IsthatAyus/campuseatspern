import { Link, useNavigate } from 'react-router-dom';

function NavItem({ to, icon, label, isActive }) {
  return (
    <Link
      to={to}
      aria-current={isActive ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
        isActive
          ? 'bg-primary-container text-on-primary-container'
          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
      }`}
    >
      <span className="material-symbols-outlined text-[20px]" style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}>
        {icon}
      </span>
      <span>{label}</span>
    </Link>
  );
}

function ActionButton({ to, icon, label, onClick }) {
  if (to) {
    return (
      <Link
        to={to}
        className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
      >
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
    >
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
      <span>{label}</span>
    </button>
  );
}

export default function Navbar({
  activePath,
  sidebarFooter,
  desktopHeader,
  children,
  userRole = 'student'
}) {
  const navigate = useNavigate();

  const getNavItems = () => {
    if (userRole === 'admin') {
      return [
        { to: '/admin', icon: 'dashboard', label: 'Dashboard' },
        { to: null, icon: 'logout', label: 'Logout', onClick: handleLogout }
      ];
    }
    if (userRole === 'canteen') {
      return [
        { to: '/canteen', icon: 'restaurant', label: 'Manager' },
        { to: null, icon: 'logout', label: 'Logout', onClick: handleLogout }
      ];
    }
    // Student navigation
    return [
      { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
      { to: '/menu', icon: 'restaurant_menu', label: 'Menu' },
      { to: '/cart', icon: 'shopping_basket', label: 'Cart' },
      { to: '/orders', icon: 'receipt_long', label: 'Orders' },
      { to: '/profile', icon: 'person', label: 'Profile' }
    ];
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const navItems = getNavItems();
  const homePath = userRole === 'admin' ? '/admin' : userRole === 'canteen' ? '/canteen' : '/dashboard';

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-outline-variant/70 bg-white px-5 py-6 md:flex">
        <Link to={homePath} className="mb-9 flex items-center gap-3 px-2" aria-label="CampusEats home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
            <span className="material-symbols-outlined text-[22px]">lunch_dining</span>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-xl font-semibold text-on-surface">CampusEats</span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-on-surface-variant">Campus dining</span>
          </span>
        </Link>

        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-on-surface-variant/70">Workspace</p>
        <nav className="flex flex-grow flex-col gap-1" aria-label="Main navigation">
          {navItems.map((item) => (
            item.to ? (
              <NavItem
                key={item.label}
                to={item.to}
                icon={item.icon}
                label={item.label}
                isActive={activePath === item.to}
              />
            ) : (
              <ActionButton
                key={item.label}
                icon={item.icon}
                label={item.label}
                onClick={item.onClick}
              />
            )
          ))}
        </nav>

        {sidebarFooter ? <div className="mt-auto border-t border-outline-variant/70 pt-5">{sidebarFooter}</div> : null}
      </aside>

      <main className="min-h-screen pb-20 md:ml-64 md:pb-0">
        {desktopHeader}
        {children}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-50 grid border-t border-outline-variant/70 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur md:hidden"
        style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
        aria-label="Mobile navigation"
      >
        {navItems.map((item) => {
          const className = `flex min-h-14 flex-col items-center justify-center gap-1 rounded-md text-[10px] font-medium ${
            item.to && activePath === item.to ? 'text-primary' : 'text-on-surface-variant'
          }`;
          const content = (
            <>
              <span className="material-symbols-outlined text-[21px]">{item.icon}</span>
              <span>{item.label}</span>
            </>
          );

          return item.to ? (
            <Link
              key={item.label}
              to={item.to}
              aria-current={activePath === item.to ? 'page' : undefined}
              className={className}
            >
              {content}
            </Link>
          ) : (
            <button key={item.label} type="button" onClick={item.onClick} className={className}>
              {content}
            </button>
          );
        })}
      </nav>
    </div>
  );
}


