import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 rounded-2xl p-8 border border-gray-700 w-full max-w-md text-center"
      >
        <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl flex items-center justify-center">
          <span className="text-5xl">🎮</span>
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-2">{t('auth.welcome')}</h1>
        <p className="text-gray-400 mb-8">{t('auth.login_description')}</p>
        
        <a
          href="/api/auth/steam"
          className="flex items-center justify-center gap-3 w-full px-6 py-4 bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 rounded-xl text-white font-semibold transition-all border border-gray-600 hover:border-gray-500"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95 0-5.52-4.48-10-10-10z"/>
          </svg>
          {t('auth.login_steam')}
        </a>
        
        <p className="mt-6 text-sm text-gray-500">
          {t('auth.privacy_note')}
        </p>
      </motion.div>
    </div>
  );
}
