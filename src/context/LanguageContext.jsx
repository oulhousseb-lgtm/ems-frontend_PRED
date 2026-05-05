import React, { createContext, useState, useContext, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState('fr');
  const [dir, setDir] = useState('ltr');

  const changeLanguage = (lang) => {
    setCurrentLang(lang);
    setDir(lang === 'ar' ? 'rtl' : 'ltr');
    localStorage.setItem('lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('lang') || 'fr';
    changeLanguage(savedLang);
  }, []);

  return (
    <LanguageContext.Provider value={{ currentLang, dir, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};