// ============================================================
// FICHIER : src/components/Common/LanguageSwitcher.jsx
// DESCRIPTION : Composant de sélection de langue
// ============================================================

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lng;
    localStorage.setItem('language', lng);
  };

  const currentLanguage = i18n.language;

  return (
    <div className="flex items-center gap-2">
      <Languages className="w-5 h-5 text-gray-500" />
      <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => changeLanguage('fr')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
            currentLanguage === 'fr' || currentLanguage === 'fr-FR'
              ? 'bg-primary text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          FR
        </button>
        <button
          onClick={() => changeLanguage('ar')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${
            currentLanguage === 'ar'
              ? 'bg-primary text-white shadow-sm'
              : 'text-gray-600 hover:bg-gray-200'
          }`}
        >
          عربي
        </button>
      </div>
    </div>
  );
};

export default LanguageSwitcher;