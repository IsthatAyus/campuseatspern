import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../lib/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await login(email, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'admin') {
        navigate('/admin');
      } else if (data.user.role === 'canteen') {
        navigate('/canteen');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="box-border flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#edf2ed] lg:p-5">
      <main className="relative box-border flex min-h-screen w-full max-w-6xl flex-col overflow-hidden bg-white lg:min-h-[min(860px,calc(100svh-40px))] lg:flex-row lg:rounded-lg">
        {/* Left Section: Hero */}
        <section className="relative hidden flex-1 overflow-hidden bg-[#174534] lg:flex">
          <img
            alt="Traditional Nepali Dining"
            className="absolute inset-0 w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCxHnZtDB99wuQCjCPAtnIajCD28Vogor-97CcTEUoDB4tVGSp7L-mBC1IJ3_WLoXR-s0kFlbr27avP58RZ4u1qVN7FR0S0Y35qHm2vb9kp9Obu-tNmgqzvX8cJ-i5O6efrXWISm6va4-Yd6p5luPJRotcnuwec1olzxsYA4MLphDUgANeZLLk-1dGraQB0xzIX8WtWAXxj6cPZu5JG9X0KmSVo-qaXTzveXb0Lov6tO6DyyPicMW4QYypPkAspiyx-2fO0qiJCpLg"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
          
          {/* Branding */}
          <div className="absolute bottom-0 left-0 flex h-full w-full flex-col justify-end p-10">
            <div className="text-white z-10 max-w-lg">
              <div className="mb-5 flex items-center gap-2">
                <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  restaurant_menu
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">CampusEats · Student dining</span>
              </div>
              <h1 className="mb-4 max-w-md font-display text-4xl font-semibold leading-tight text-white xl:text-5xl">Authentic Flavors, Every Bite</h1>
              <p className="mb-7 max-w-md text-base leading-relaxed text-white/85">Premium Himalayan cuisine delivered fresh to your dorm. Fast, fresh, delicious.</p>
              
              <div className="flex gap-3">
                <div className="rounded-md border border-white/25 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <span className="block text-xs text-white/70 font-medium">Momos from</span>
                  <span className="text-2xl font-bold">NPR 99</span>
                </div>
                <div className="rounded-md border border-white/25 bg-white/10 px-4 py-3 backdrop-blur-sm">
                  <span className="block text-xs text-white/70 font-medium">Free Delivery</span>
                  <span className="text-xl font-bold">On Orders</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Section: Login Form */}
        <section className="relative flex w-full flex-col overflow-visible bg-white px-6 py-8 sm:px-10 lg:w-[46%] lg:px-12">
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
            {/* Branding */}
            <div className="mb-2.5 sm:mb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  fastfood
                </span>
                <h2 className="font-display text-xl font-semibold text-on-surface">CampusEats</h2>
              </div>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-on-surface-variant">Student dining</p>
            </div>

            {/* Welcome Header */}
            <div className="mb-3 sm:mb-3.5">
              <h3 className="font-display text-3xl font-semibold text-on-surface">Welcome back</h3>
              <p className="mt-1 text-sm text-on-surface-variant">Sign in to order meals</p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-2.5 p-2.5 bg-error-container border border-error rounded-lg flex-shrink-0">
                <p className="text-xs text-on-error-container font-medium">{error}</p>
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleLogin} className="space-y-2 w-full flex-shrink-0">
              {/* Email Input */}
              <div className="space-y-0.5">
                <label className="text-base font-medium text-on-surface-variant ml-1" htmlFor="email">
                  Email
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-on-surface-variant text-sm group-focus-within:text-primary transition-colors">
                      mail
                    </span>
                  </div>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@campus.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-md border border-outline-variant bg-[#f7f9f6] py-3 pl-10 pr-3 text-sm transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-0.5">
                <div className="flex items-center justify-between px-1">
                  <label className="text-base font-medium text-on-surface-variant" htmlFor="password">
                    Password
                  </label>
                  <span className="text-xs text-on-surface-variant">Use your campus account</span>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-on-surface-variant text-sm group-focus-within:text-primary transition-colors">
                      lock
                    </span>
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-md border border-outline-variant bg-[#f7f9f6] py-3 pl-10 pr-10 text-sm transition-colors focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-on-surface-variant text-sm hover:text-on-surface transition-colors">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-0.5">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                  <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </button>
              </div>
            </form>

            {/* Signup Link */}
            <div className="mt-5 border-t border-outline-variant/70 pt-5 text-center">
              <p className="text-sm text-on-surface-variant">
                Don't have an account?{' '}
                <Link to="/signup" className="text-primary font-bold hover:text-primary/80 transition-colors">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mx-auto mt-6 w-full max-w-sm border-t border-outline-variant/50 pt-4 text-center text-xs text-on-surface-variant/70">
            <span>CampusEats · Student dining</span>
          </div>
        </section>
      </main>
    </div>
  );
}