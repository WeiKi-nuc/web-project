import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-gray-900 border-t border-gray-800 py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-lg flex items-center justify-center">
                <span className="text-black font-bold">D</span>
              </div>
              <span className="text-lg font-bold text-white">dodepcs</span>
            </div>
            <p className="text-gray-400 text-sm">
              The premier CS2 case opening platform. Open cases and withdraw your skins instantly!
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.quick_links')}</h4>
            <div className="flex flex-col gap-2">
              <Link to="/cases" className="text-gray-400 hover:text-yellow-400 transition-colors">
                {t('nav.cases')}
              </Link>
              <Link to="/faq" className="text-gray-400 hover:text-yellow-400 transition-colors">
                {t('nav.faq')}
              </Link>
              <Link to="/support" className="text-gray-400 hover:text-yellow-400 transition-colors">
                {t('footer.support')}
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.legal')}</h4>
            <div className="flex flex-col gap-2">
              <Link to="/terms" className="text-gray-400 hover:text-yellow-400 transition-colors">
                {t('footer.terms')}
              </Link>
              <Link to="/privacy" className="text-gray-400 hover:text-yellow-400 transition-colors">
                {t('footer.privacy')}
              </Link>
              <Link to="/provably-fair" className="text-gray-400 hover:text-yellow-400 transition-colors">
                {t('footer.provably_fair')}
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.connect')}</h4>
            <div className="flex gap-3">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-black transition-all">
                <span className="text-xl">📱</span>
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-black transition-all">
                <span className="text-xl">💬</span>
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center text-gray-400 hover:bg-yellow-500 hover:text-black transition-all">
                <span className="text-xl">🐦</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-gray-500 text-sm">
          © 2024 dodepcs. All rights reserved. Not affiliated with Valve.
        </div>
      </div>
    </footer>
  );
}
