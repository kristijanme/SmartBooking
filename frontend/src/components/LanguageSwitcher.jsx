import { useTranslation } from 'react-i18next';

const LANGUAGES = [
  { code: 'en', label: 'EN', full: 'English' },
  { code: 'mk', label: 'МК', full: 'Македонски' },
  { code: 'sq', label: 'SQ', full: 'Shqip' },
];

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const handleChange = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('sb_lang', code);
  };

  return (
    <div className="lang-switcher">
      {LANGUAGES.map(lang => (
        <button
          key={lang.code}
          className={`lang-btn ${i18n.language === lang.code ? 'active' : ''}`}
          onClick={() => handleChange(lang.code)}
          title={lang.full}
          aria-label={lang.full}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
}
