import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';

const links = [
  { to: '/', label: 'Dashboard', end: true, icon: 'M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10' },
  { to: '/products', label: 'Products', icon: 'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8' },
  { to: '/movements/new', label: 'Record', icon: 'M12 5v14M5 12h14' },
  { to: '/ledger', label: 'Ledger', icon: 'M4 5h16M4 10h16M4 15h10M4 20h10' },
];

function Icon({ d }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Layout() {
  const { profile, user, signOut } = useAuth();
  const navigate = useNavigate();
  const name = profile?.full_name || user?.email;

  async function handleSignOut() {
    navigate('/login', { replace: true });
    await signOut();
  }

  return (
    <div className="min-h-screen md:flex">
      {/* Sidebar (desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col bg-ink px-4 py-6 text-white md:flex">
        <Logo className="px-2 text-white" />
        <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon d={l.icon} />
              {l.label === 'Record' ? 'Record movement' : l.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/15 pt-4">
          <p className="truncate px-2 text-sm font-semibold">{name}</p>
          <p className="px-2 text-xs text-white/60">{profile?.role === 'admin' ? 'Administrator' : 'Staff'}</p>
          <button onClick={handleSignOut} className="mt-3 w-full rounded-md px-3 py-2 text-left text-sm text-white/70 hover:bg-white/5 hover:text-white">
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar (mobile) */}
        <header className="flex items-center justify-between bg-ink px-4 py-3 text-white md:hidden">
          <Logo className="text-white" />
          <button onClick={handleSignOut} className="text-sm text-white/80">Sign out</button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
          <Outlet />
        </main>

        {/* Bottom tabs (mobile) */}
        <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-paper-line bg-paper-card md:hidden" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2 text-xs font-medium ${isActive ? 'text-pulse' : 'text-ink-mute'}`
              }
            >
              <Icon d={l.icon} />
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
