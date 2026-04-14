import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import LanguageSelector from '../common/LanguageSelector';
import BalanceDisplay from '../common/BalanceDisplay';

export default function Header() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { path: '/', label: t('nav.home') },
    { path: '/cases', label: t('nav.cases') },
    { path: '/faq', label: t('nav.faq') },
  ];

  const protectedLinks = [
    { path: '/inventory', label: t('nav.inventory') },
    { path: '/deposit', label: t('nav.deposit') },
    { path: '/profile', label: t('nav.profile') },
  ];

  return (
    <header className="bg-gray-900/80 backdrop-blur-md border-b border-gray-800 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
              <span className="text-black font-bold text-xl">D</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              dodepcs
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {[...navLinks, ...(user ? protectedLinks : [])].map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-lg transition-all ${
                  location.pathname === link.path
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-lg text-red-400 hover:bg-red-500/20 transition-all"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4">
            <LanguageSelector />
            
            {user ? (
              <div className="flex items-center gap-3">
                <BalanceDisplay />
                <div className="flex items-center gap-2">
                  <img
                    src={user.avatar || '/default-avatar.png'}
                    alt={user.username}
                    className="w-8 h-8 rounded-full"
                  />
                  <button
                    onClick={logout}
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                  >
                    {t('auth.logout')}
                  </button>
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg text-black font-semibold hover:from-yellow-400 hover:to-orange-400 transition-all"
              >
                {t('auth.login_steam')}
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
