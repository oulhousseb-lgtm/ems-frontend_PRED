// ============================================================
// FICHIER : src/pages/Home.jsx
// DESCRIPTION : Page d'accueil de la plateforme PRED
// FONCTIONNALITÉS : Présentation, statistiques, fonctionnalités, CTA
// ============================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Scale, FileText, Clock, Shield, ChevronRight, Gavel } from 'lucide-react';
import LanguageSwitcher from '../components/Common/LanguageSwitcher';

/**
 * Page d'accueil de PRED
 * Affiche la présentation de la plateforme, les statistiques et les fonctionnalités
 */
const Home = () => {
  // Hook de traduction pour supporter le français et l'arabe
  const { t } = useTranslation();

  // Liste des fonctionnalités à afficher
  const features = [
    { icon: FileText, key: 'digital' },
    { icon: Clock, key: 'tracking' },
    { icon: Shield, key: 'security' },
    { icon: Gavel, key: 'official' }
  ];

  // Statistiques affichées sur la page d'accueil
  const stats = [
    { value: '10,000+', key: 'cases_filed' },
    { value: '98%', key: 'satisfaction' },
    { value: '48h', key: 'response_time' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Sélecteur de langue - Position fixe en haut à droite */}
      <div className="fixed top-4 right-4 z-50">
        <LanguageSwitcher />
      </div>

      {/* Barre de navigation principale */}
      <nav className="px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo et nom de la plateforme */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center shadow-md">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-primary">PRED</span>
          </div>
          {/* Boutons de connexion et d'inscription */}
          <div className="flex items-center gap-4">
            <Link to="/login" className="px-5 py-2 text-primary font-medium hover:bg-primary/5 rounded-lg transition-colors">
              {t('login') || 'Se connecter'}
            </Link>
            <Link to="/register" className="px-5 py-2 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg transition-all shadow-md hover:shadow-lg">
              {t('register') || 'Créer un compte'}
            </Link>
          </div>
        </div>
      </nav>

      {/* Section Hero - Présentation principale */}
      <section className="px-6 py-16 md:py-24">
        <div className="max-w-7xl mx-auto text-center">
          {/* Badge "Plateforme Officielle" */}
          <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6">
            <Scale className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {t('official_platform') || 'Plateforme Officielle du Ministère de la Justice'}
            </span>
          </div>
          
          {/* Titre principal */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            {t('hero_title') || 'Déposez vos recours en ligne'}<br />
            <span className="text-primary">{t('hero_title_highlight') || 'en toute simplicité'}</span>
          </h1>
          
          {/* Sous-titre */}
          <p className="text-xl text-gray-600 mb-10 max-w-3xl mx-auto">
            {t('hero_subtitle') || 'La Plateforme de Recours Électronique à Distance vous permet de suivre vos dossiers judiciaires 24h/24 et 7j/7 en toute sécurité.'}
          </p>
          
          {/* Boutons d'action */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl">
              {t('start_now') || 'Commencer maintenant'}
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link to="/about" className="inline-flex items-center gap-2 px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-xl border border-gray-200 transition-all shadow-md hover:shadow-lg">
              {t('learn_more') || 'En savoir plus'}
            </Link>
          </div>
        </div>
      </section>

      {/* Section Statistiques */}
      <section className="px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-8 text-center shadow-lg border border-gray-100">
                <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-gray-600 font-medium">{t(stat.key) || stat.key}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Fonctionnalités */}
      <section className="px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {t('features_title') || 'Pourquoi choisir PRED ?'}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('features_subtitle') || 'Une plateforme moderne et sécurisée pour tous vos recours judiciaires'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {t(`feature_${feature.key}_title`) || feature.key}
                </h3>
                <p className="text-gray-600 text-sm">
                  {t(`feature_${feature.key}_desc`) || ''}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Call-to-Action */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary to-primary-light rounded-2xl p-12 text-center shadow-xl">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t('cta_title') || 'Prêt à déposer votre recours ?'}
          </h2>
          <p className="text-white/90 text-lg mb-8">
            {t('cta_subtitle') || 'Rejoignez les milliers de justiciables qui utilisent PRED pour leurs démarches judiciaires'}
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary font-semibold rounded-xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl">
            {t('create_account_now') || 'Créer un compte gratuitement'}
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Pied de page */}
      <footer className="px-6 py-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Scale className="w-6 h-6 text-primary" />
              <span className="text-lg font-semibold text-primary">PRED</span>
            </div>
            <div className="flex gap-6 text-sm text-gray-600">
              <Link to="/cgu" className="hover:text-primary transition-colors">{t('terms') || 'Conditions générales'}</Link>
              <Link to="/privacy" className="hover:text-primary transition-colors">{t('privacy') || 'Confidentialité'}</Link>
              <Link to="/contact" className="hover:text-primary transition-colors">{t('contact') || 'Contact'}</Link>
            </div>
            <p className="text-sm text-gray-500">
              © 2026 PRED - {t('ministry_justice') || 'Ministère de la Justice - Royaume du Maroc'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;