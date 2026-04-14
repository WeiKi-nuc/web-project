import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiExternalLink, FiGithub, FiTwitter, FiMessageCircle } from 'react-icons/fi';

const Footer: React.FC = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-dark-600 border-t border-dark-200 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <img src="/logo.svg" alt="DodePCS" className="h-8 w-8" />
              <span className="text-xl font-bold gradient-text">DodePCS</span>
            </Link>
            <p className="text-gray-400 text-sm">{t('footer.description')}</p>
            <div className="flex gap-4 mt-4">
              <SocialLink href="https://twitter.com" icon={FiTwitter} />
              <SocialLink href="https://github.com/dodepcs" icon={FiGithub} />
              <SocialLink href="https://discord.gg/dodepcs" icon={FiMessageCircle} />
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.games')}</h4>
            <ul className="space-y-2">
              <li><FooterLink to="/cases">{t('footer.cases')}</FooterLink></li>
              <li><FooterLink to="/games/coinflip">{t('footer.coinflip')}</FooterLink></li>
              <li><FooterLink to="/games/crash">{t('footer.crash')}</FooterLink></li>
              <li><FooterLink to="/games/jackpot">{t('footer.jackpot')}</FooterLink></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.support')}</h4>
            <ul className="space-y-2">
              <li><FooterLink to="/faq">{t('footer.faq')}</FooterLink></li>
              <li><FooterLink to="/support">{t('footer.support')}</FooterLink></li>
              <li><FooterLink to="/terms">{t('footer.terms')}</FooterLink></li>
              <li><FooterLink to="/privacy">{t('footer.privacy')}</FooterLink></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.partners')}</h4>
            <ul className="space-y-2">
              <li><FooterLink to="/affiliate">{t('footer.affiliate')}</FooterLink></li>
              <li><FooterLink to="/provably-fair">{t('footer.provably_fair')}</FooterLink></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-dark-200 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm">
            © {year} DodePCS. {t('footer.rights')}
          </p>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>{t('footer.age_restriction')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FooterLink: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => {
  return (
    <Link to={to} className="text-gray-400 hover:text-white transition-colors">
      {children}
    </Link>
  );
};

const SocialLink: React.FC<{ href: string; icon: React.FC<{ className?: string }> }> = ({ href, icon: Icon }) => {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-gray-400 hover:text-white transition-colors"
    >
      <Icon className="w-5 h-5" />
    </a>
  );
};

export default Footer;
