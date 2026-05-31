// ============================================================
// FICHIER : src/pages/Home.jsx
// DESCRIPTION : Page d'accueil officielle - PREP
// VERSION : Design professionnel et institutionnel
// ============================================================

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Scale, FileText, Clock, ChevronRight, 
  Heart, CheckCircle, ArrowRight, LogIn, UserPlus,
  Building2, Lock, Zap, Shield, Users, Briefcase,
  Award, Globe, Database, Headphones, TrendingUp,
  Eye, Fingerprint, Server, LayoutDashboard
} from 'lucide-react';
import LanguageSwitcher from '../components/Common/LanguageSwitcher';

// Import direct des images depuis src/IMAGES/
import logoMaroc from '../IMAGES/شعارالمملكة المغربية.png';
import bgFooter from '../IMAGES/bg-footer.png';

const Home = () => {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const currentLang = isRTL ? 'ar' : 'fr';

  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const features = [
    { 
      icon: Zap, 
      color: 'blue',
      title: currentLang === 'ar' ? 'إيداع إلكتروني فوري' : 'Dépôt Électronique Instantané',
      desc: currentLang === 'ar' ? 'تقديم الطلبات والمراسلات إلكترونياً دون الحاجة للتنقل أو الانتظار' : 'Soumettez vos réquisitions et correspondances en ligne sans déplacement ni attente'
    },
    { 
      icon: Clock, 
      color: 'green',
      title: currentLang === 'ar' ? 'تتبع آني للملفات' : 'Suivi en Temps Réel',
      desc: currentLang === 'ar' ? 'تابع حالة طلباتك ومستجداتها في أي وقت ومن أي مكان' : 'Suivez l\'état de vos dossiers et leurs mises à jour à tout moment et de n\'importe où'
    },
    { 
      icon: Shield, 
      color: 'purple',
      title: currentLang === 'ar' ? 'أمان وموثوقية' : 'Sécurité et Fiabilité',
      desc: currentLang === 'ar' ? 'بيانات مشفرة ومحمية بأعلى معايير الأمان السيبراني' : 'Données chiffrées et protégées selon les plus hauts standards de cybersécurité'
    },
    { 
      icon: Database, 
      color: 'indigo',
      title: currentLang === 'ar' ? 'أرشفة رقمية' : 'Archivage Numérique',
      desc: currentLang === 'ar' ? 'حفظ آمن للملفات والوثائق القضائية مع إمكانية الوصول السريع' : 'Conservation sécurisée des dossiers et documents judiciaires avec accès rapide'
    },
    { 
      icon: Users, 
      color: 'orange',
      title: currentLang === 'ar' ? 'إدارة الأطراف' : 'Gestion des Parties',
      desc: currentLang === 'ar' ? 'تسجيل شامل للمستأنفين والمتهمين والضحايا والشهود' : 'Enregistrement complet des appelants, accusés, victimes et témoins'
    },
    { 
      icon: FileText, 
      color: 'teal',
      title: currentLang === 'ar' ? 'تقارير وإحصائيات' : 'Rapports et Statistiques',
      desc: currentLang === 'ar' ? 'تقارير مفصلة وإحصائيات دقيقة لأداء المنصة' : 'Rapports détaillés et statistiques précises des performances de la plateforme'
    }
  ];

  const stats = [
    { value: '1000+', label: currentLang === 'ar' ? 'ملف قضائي' : 'Dossiers Judiciaires', icon: FileText, trend: '+47%' },
    { value: '98%', label: currentLang === 'ar' ? 'رضا المستخدمين' : 'Satisfaction Utilisateurs', icon: CheckCircle, trend: '+12%' },
    { value: '24/7', label: currentLang === 'ar' ? 'خدمة متواصلة' : 'Service Continu', icon: Clock, trend: '24h/24' },
    { value: '100%', label: currentLang === 'ar' ? 'آمن وموثوق' : 'Sécurisé & Fiable', icon: Shield, trend: 'ISO 27001' }
  ];

  const partners = [
    { name: 'وزارة العدل', nameFr: 'Ministère de la Justice', icon: Building2 },
    { name: 'المجلس الأعلى للسلطة القضائية', nameFr: 'Conseil Supérieur du Pouvoir Judiciaire', icon: Scale },
    { name: 'النيابة العامة', nameFr: 'Parquet Général', icon: Shield },
    { name: 'الهيئة الوطنية للمحامين', nameFr: 'Ordre National des Avocats', icon: Briefcase }
  ];

  const colors = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', hover: 'hover:bg-blue-100' },
    green: { bg: 'bg-green-50', text: 'text-green-600', hover: 'hover:bg-green-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', hover: 'hover:bg-purple-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', hover: 'hover:bg-indigo-100' },
    orange: { bg: 'bg-orange-50', text: 'text-orange-600', hover: 'hover:bg-orange-100' },
    teal: { bg: 'bg-teal-50', text: 'text-teal-600', hover: 'hover:bg-teal-100' }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* ============================================================ */}
      {/* HEADER OFFICIEL - Sticky avec effet */}
      {/* ============================================================ */}
      <header className={`bg-white border-b border-gray-200 sticky top-0 z-40 transition-shadow duration-300 ${scrolled ? 'shadow-lg' : 'shadow-sm'}`}>
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src={logoMaroc}
                alt="Armoiries du Royaume du Maroc" 
                className="h-14 w-auto hover:scale-105 transition-transform duration-300"
              />
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Réquisitions Électroniques'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'وزارة العدل - المملكة المغربية' : 'Ministère de la Justice - Royaume du Maroc'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3">
                <Link to="/login" className="hidden sm:flex items-center gap-2 px-5 py-2.5 text-primary font-medium hover:bg-primary/5 rounded-lg transition-all duration-300">
                  <LogIn className="w-4 h-4" />
                  {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
                </Link>
                <Link to="/register" className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-medium rounded-lg transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                  <UserPlus className="w-4 h-4" />
                  {currentLang === 'ar' ? 'إنشاء حساب' : 'Créer un compte'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* SECTION HERO - Améliorée */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 pointer-events-none" />
        <div className="absolute top-20 right-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        
        <div className="px-6 py-16 md:py-24 lg:py-32">
          <div className="max-w-7xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className={isRTL ? 'text-right' : 'text-left'}>
                <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6 animate-pulse">
                  <Building2 className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    {currentLang === 'ar' ? 'منصة رسمية تابعة لوزارة العدل' : 'Plateforme Officielle du Ministère de la Justice'}
                  </span>
                </div>
                
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                  <span className="bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">
                    {currentLang === 'ar' ? 'رقمنة العدالة' : 'Digitalisation de la Justice'}
                  </span>
                  <br />
                  {currentLang === 'ar' 
                    ? 'للنيابة العامة'
                    : 'pour le Parquet'}
                </h1>
                
                <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                  {currentLang === 'ar' 
                    ? 'منصة متكاملة لتبادل المراسلات والطلبات بين النيابة العامة والمحامين والمتقاضين، توفر إدارة آمنة وفعالة للملفات القضائية على مدار الساعة.'
                    : 'Plateforme intégrée pour l\'échange de correspondances et réquisitions entre le Parquet, les avocats et les justiciables, offrant une gestion sécurisée et efficace des dossiers judiciaires 24h/24.'
                  }
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link to="/register" className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-primary to-primary-dark hover:from-primary-dark hover:to-primary text-white font-semibold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                    <span>{currentLang === 'ar' ? 'ابدأ الآن' : 'Commencer maintenant'}</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link to="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-xl border border-gray-200 transition-all duration-300 shadow-md hover:shadow-lg">
                    {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
                  </Link>
                </div>

                {/* Trust badges */}
                <div className="flex flex-wrap gap-4 mt-8 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span>{currentLang === 'ar' ? 'بيانات آمنة' : 'Données sécurisées'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Fingerprint className="w-4 h-4 text-blue-500" />
                    <span>{currentLang === 'ar' ? 'تشفير متقدم' : 'Chiffrement avancé'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Server className="w-4 h-4 text-purple-500" />
                    <span>{currentLang === 'ar' ? 'استضافة وطنية' : 'Hébergement national'}</span>
                  </div>
                </div>
              </div>
              
              {/* Hero Image / Stats Grid */}
              <div className="hidden lg:block">
                <div className="relative">
                  <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent rounded-3xl p-8">
                    <div className="grid grid-cols-2 gap-4">
                      {features.slice(0, 4).map((f, i) => (
                        <div key={i} className="bg-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                          <div className={`w-10 h-10 ${colors[f.color].bg} rounded-lg flex items-center justify-center mb-3`}>
                            <f.icon className={`w-5 h-5 ${colors[f.color].text}`} />
                          </div>
                          <p className="text-sm font-semibold text-gray-800">{f.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Floating elements */}
                  <div className="absolute -top-6 -right-6 w-20 h-20 bg-primary/10 rounded-full animate-pulse" />
                  <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-primary/10 rounded-full animate-pulse delay-1000" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION STATISTIQUES - Améliorée */}
      {/* ============================================================ */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {currentLang === 'ar' ? 'منصتنا بالأرقام' : 'Notre plateforme en chiffres'}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {currentLang === 'ar' 
                ? 'نتائج ملموسة وإنجازات محققة منذ إطلاق المنصة'
                : 'Des résultats concrets et des réalisations accomplies depuis le lancement de la plateforme'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="group bg-white rounded-2xl p-6 text-center shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="w-8 h-8 text-primary" />
                </div>
                <div className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 font-medium mb-1">{stat.label}</div>
                <div className="text-xs text-green-600 bg-green-50 inline-block px-2 py-0.5 rounded-full">
                  {stat.trend}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION FONCTIONNALITÉS - Améliorée */}
      {/* ============================================================ */}
      <section className="px-6 py-16 bg-gradient-to-br from-slate-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-4">
              <LayoutDashboard className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-primary">
                {currentLang === 'ar' ? 'مزايا المنصة' : 'Fonctionnalités'}
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {currentLang === 'ar' ? 'خدمات وحلول متكاملة' : 'Services et solutions intégrés'}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {currentLang === 'ar' 
                ? 'منصة متطورة تلبي احتياجات جميع المتدخلين في العملية القضائية'
                : 'Une plateforme avancée répondant aux besoins de tous les intervenants dans le processus judiciaire'}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2">
                <div className={`w-14 h-14 ${colors[feature.color].bg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className={`w-7 h-7 ${colors[feature.color].text}`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.desc}</p>
                <div className={`mt-4 w-8 h-0.5 ${colors[feature.color].bg} rounded-full group-hover:w-12 transition-all duration-300`} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION PARTENAIRES */}
      {/* ============================================================ */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-semibold text-gray-800 mb-2">
              {currentLang === 'ar' ? 'شركاؤنا المؤسساتيون' : 'Nos partenaires institutionnels'}
            </h3>
            <p className="text-gray-500">
              {currentLang === 'ar' ? 'تحت إشراف وزارة العدل وبشراكة مع' : 'Sous la supervision du Ministère de la Justice et en partenariat avec'}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {partners.map((partner, index) => (
              <div key={index} className="flex flex-col items-center text-center p-4 rounded-xl hover:bg-gray-50 transition-all duration-300">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                  <partner.icon className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm font-medium text-gray-700">
                  {currentLang === 'ar' ? partner.name : partner.nameFr}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION CALL-TO-ACTION - Améliorée */}
      {/* ============================================================ */}
      <section className="px-6 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-r from-primary via-primary to-primary-dark rounded-3xl p-10 md:p-12 text-center shadow-2xl relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
              <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 opacity-50" />
            </div>
            
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
                <Scale className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                {currentLang === 'ar' ? 'جاهز لتجربة العدالة الرقمية؟' : 'Prêt à expérimenter la justice numérique ?'}
              </h2>
              <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
                {currentLang === 'ar' 
                  ? 'انضم إلى منصة PREP اليوم واستفد من خدماتنا الرقمية المتطورة'
                  : 'Rejoignez la plateforme PREP dès aujourd\'hui et bénéficiez de nos services numériques avancés'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-primary font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                  <UserPlus className="w-5 h-5" />
                  {currentLang === 'ar' ? 'إنشاء حساب جديد' : 'Créer un compte'}
                </Link>
                <Link to="/login" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-300 border border-white/30">
                  <LogIn className="w-5 h-5" />
                  {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* PIED DE PAGE - Amélioré */}
      {/* ============================================================ */}
      <footer className="relative text-white min-h-[350px]">
        <div 
          className="absolute inset-0 bg-repeat"
          style={{ backgroundImage: `url(${bgFooter})` }}
        />
        
        {/* Overlay pour lisibilité */}
        <div className="absolute inset-0 bg-black/20" />
        
        <div className="relative z-10 px-6 py-12">
          <div className="max-w-7xl mx-auto">
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              {/* Colonne 1 : Logo et description */}
              <div className="md:col-span-2">
                <div className="flex items-center gap-3 mb-4">
                  <img src={logoMaroc} alt="Armoiries du Maroc" className="h-12 w-auto" />
                  <div>
                    <p className="text-lg font-semibold text-white drop-shadow-md">PREP</p>
                    <p className="text-xs text-white/70">
                      {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية' : 'Plateforme des Réquisitions Électroniques'}
                    </p>
                  </div>
                </div>
                <p className="text-white/80 text-sm leading-relaxed max-w-md drop-shadow-md">
                  {currentLang === 'ar' 
                    ? 'منصة متكاملة تهدف إلى رقمنة وتسهيل إجراءات الطلبات الإلكترونية للنيابة العامة، وفق أعلى معايير الأمان والجودة.'
                    : 'Plateforme intégrée visant à digitaliser et faciliter les procédures de réquisitions électroniques du Parquet, selon les plus hauts standards de sécurité et de qualité.'}
                </p>
              </div>
              
              {/* Colonne 2 : Liens rapides */}
              <div>
                <h4 className="font-semibold text-white mb-4 text-lg drop-shadow-md">
                  {currentLang === 'ar' ? 'روابط سريعة' : 'Liens rapides'}
                </h4>
                <ul className="space-y-2 text-white/70 text-sm">
                  <li><Link to="/" className="hover:text-white transition-colors">{currentLang === 'ar' ? 'الرئيسية' : 'Accueil'}</Link></li>
                  <li><Link to="/login" className="hover:text-white transition-colors">{currentLang === 'ar' ? 'تسجيل الدخول' : 'Connexion'}</Link></li>
                  <li><Link to="/register" className="hover:text-white transition-colors">{currentLang === 'ar' ? 'إنشاء حساب' : 'Inscription'}</Link></li>
                </ul>
              </div>
              
              {/* Colonne 3 : Contact */}
              <div>
                <h4 className="font-semibold text-white mb-4 text-lg drop-shadow-md">
                  {currentLang === 'ar' ? 'معلومات الاتصال' : 'Coordonnées'}
                </h4>
                <div className="space-y-3 text-white/70 text-sm">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-5 h-5 text-white/50 flex-shrink-0 mt-0.5" />
                    <span className="drop-shadow-md">
                      {currentLang === 'ar' 
                        ? 'وزارة العدل - الرباط، المملكة المغربية'
                        : 'Ministère de la Justice - Rabat, Royaume du Maroc'}
                    </span>
                  </div>
                  <p className="flex items-center gap-3 drop-shadow-md">
                    <span>✉</span>
                    <a href="mailto:contact@prep.ma" className="hover:text-white transition-colors">contact@prep.ma</a>
                  </p>
                </div>
              </div>
            </div>
            
            <div className="border-t border-white/20 pt-6 text-center">
              <p className="text-sm text-white/60 drop-shadow-md">
                © {new Date().getFullYear()} PREP - {currentLang === 'ar' ? 'جميع الحقوق محفوظة' : 'Tous droits réservés'}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;