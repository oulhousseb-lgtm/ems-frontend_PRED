// ============================================================
// FICHIER : src/pages/Home.jsx
// DESCRIPTION : Page d'accueil officielle - PREP
// ============================================================

import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Scale, FileText, Clock, ChevronRight, 
  Heart, CheckCircle, ArrowRight, LogIn, UserPlus,
  Building2, Lock, Zap, Shield
} from 'lucide-react';
import LanguageSwitcher from '../components/Common/LanguageSwitcher';

// Import direct des images depuis src/IMAGES/
import logoMaroc from '../IMAGES/شعارالمملكة المغربية.png';
import bgFooter from '../IMAGES/bg-footer.png';

const Home = () => {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const currentLang = isRTL ? 'ar' : 'fr';

  const features = [
    { 
      icon: Zap, 
      color: 'blue',
      title: currentLang === 'ar' ? 'إيداع إلكتروني فوري' : 'Depot Electronique Instantane',
      desc: currentLang === 'ar' ? 'تقديم الطلبات والمراسلات إلكترونياً دون الحاجة للتنقل أو الانتظار' : 'Soumettez vos requisitions et correspondances en ligne sans deplacement ni attente'
    },
    { 
      icon: Clock, 
      color: 'green',
      title: currentLang === 'ar' ? 'تتبع آني للملفات' : 'Suivi en Temps Reel',
      desc: currentLang === 'ar' ? 'تابع حالة طلباتك ومستجداتها في أي وقت ومن أي مكان' : 'Suivez l\'etat de vos dossiers et leurs mises a jour a tout moment et de n\'importe ou'
    },
    { 
      icon: Shield, 
      color: 'purple',
      title: currentLang === 'ar' ? 'أمان وموثوقية' : 'Securite et Fiabilite',
      desc: currentLang === 'ar' ? 'بيانات مشفرة ومحمية بأعلى معايير الأمان السيبراني' : 'Donnees chiffrees et protegees selon les plus hauts standards de cybersecurite'
    },
    { 
      icon: Heart, 
      color: 'red',
      title: currentLang === 'ar' ? 'حماية الضحايا' : 'Protection des Victimes',
      desc: currentLang === 'ar' ? 'إدارة شاملة لملفات الضحايا مع توثيق دقيق لطبيعة الأضرار' : 'Gestion complete des dossiers de victimes avec documentation precise des prejudices'
    }
  ];

  const stats = [
    { value: '500+', label: currentLang === 'ar' ? 'ملف مودع' : 'Dossiers deposes', icon: FileText },
    { value: '98%', label: currentLang === 'ar' ? 'رضا المستخدمين' : 'Satisfaction', icon: CheckCircle },
    { value: '24/7', label: currentLang === 'ar' ? 'خدمة متواصلة' : 'Service continu', icon: Clock }
  ];

  const colors = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-600' },
    green: { bg: 'bg-green-100', text: 'text-green-600' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-600' },
    red: { bg: 'bg-red-100', text: 'text-red-600' }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* ============================================================ */}
      {/* HEADER OFFICIEL */}
      {/* ============================================================ */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src={logoMaroc}
                alt="Armoiries du Royaume du Maroc" 
                className="h-14 w-auto"
              />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Requisitions'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'إلكترونيات النيابة العامة' : 'Electroniques du Parquet'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <div className="flex items-center gap-3">
                <Link to="/login" className="flex items-center gap-2 px-5 py-2.5 text-primary font-medium hover:bg-primary/5 rounded-lg transition-colors">
                  <LogIn className="w-4 h-4" />
                  {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
                </Link>
                <Link to="/register" className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-dark text-white font-medium rounded-lg transition-all shadow-md hover:shadow-lg">
                  <UserPlus className="w-4 h-4" />
                  {currentLang === 'ar' ? 'إنشاء حساب' : 'Creer un compte'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* SECTION HERO */}
      {/* ============================================================ */}
      <section className="px-6 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className={isRTL ? 'text-right' : 'text-left'}>
              <div className="inline-flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full mb-6">
                <Building2 className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  {currentLang === 'ar' ? 'منصة رسمية تابعة لوزارة العدل' : 'Plateforme Officielle du Ministere de la Justice'}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                {currentLang === 'ar' 
                  ? 'رقمنة الطلبات الإلكترونية للنيابة العامة'
                  : 'Digitalisation des Requisitions Electroniques du Parquet'
                }
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                {currentLang === 'ar' 
                  ? 'منصة متكاملة لتبادل المراسلات والطلبات بين النيابة العامة والمحاكم، توفر إدارة آمنة وفعالة للملفات القضائية على مدار الساعة.'
                  : 'Plateforme integree pour l\'echange de correspondances et requisitions entre le Parquet et les tribunaux, offrant une gestion securisee et efficace des dossiers judiciaires 24h/24.'
                }
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-primary hover:bg-primary-dark text-white font-semibold rounded-xl transition-all shadow-lg hover:shadow-xl">
                  {currentLang === 'ar' ? 'ابدأ الآن' : 'Commencer maintenant'}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/login" className="inline-flex items-center gap-2 px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-xl border border-gray-200 transition-all shadow-md hover:shadow-lg">
                  {currentLang === 'ar' ? 'تسجيل الدخول' : 'Se connecter'}
                </Link>
              </div>
            </div>
            
            <div className="hidden lg:flex justify-center">
              <div className="relative">
                <div className="w-96 h-96 bg-gradient-to-br from-primary/10 to-primary/5 rounded-3xl flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-4 p-8">
                    {features.map((f, i) => (
                      <div key={i} className="bg-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow">
                        <f.icon className={`w-8 h-8 ${colors[f.color].text} mb-2`} />
                        <p className="text-sm font-medium text-gray-700">{f.title}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-24 h-24 bg-primary/10 rounded-full" />
                <div className="absolute -bottom-4 -left-4 w-16 h-16 bg-primary/10 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION STATISTIQUES */}
      {/* ============================================================ */}
      <section className="px-6 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="bg-white rounded-xl p-8 text-center shadow-lg border border-gray-100 hover:shadow-xl transition-all group">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-4xl font-bold text-primary mb-2">{stat.value}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION FONCTIONNALITES */}
      {/* ============================================================ */}
      <section className="px-6 py-16 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              {currentLang === 'ar' ? 'لماذا منصتنا ؟' : 'Pourquoi notre plateforme ?'}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {currentLang === 'ar' 
                ? 'حل شامل ومتكامل لرقمنة إجراءات النيابة العامة بالمغرب'
                : 'Une solution complete et integree pour la digitalisation des procedures du Parquet au Maroc'
              }
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all hover:-translate-y-1">
                <div className={`w-14 h-14 ${colors[feature.color].bg} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-7 h-7 ${colors[feature.color].text}`} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* SECTION CALL-TO-ACTION */}
      {/* ============================================================ */}
      <section className="px-6 py-16">
        <div className="max-w-4xl mx-auto bg-gradient-to-r from-primary to-primary-dark rounded-2xl p-12 text-center shadow-xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>
          
          <div className="relative z-10">
            <Scale className="w-12 h-12 text-white/80 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-4">
              {currentLang === 'ar' ? 'هل أنت مستعد للبدء ؟' : 'Pret a demarrer ?'}
            </h2>
            <p className="text-white/90 text-lg mb-8">
              {currentLang === 'ar' 
                ? 'انضم إلى منظومة النيابة العامة الرقمية وساهم في تحديث الإدارة القضائية بالمملكة'
                : 'Rejoignez le systeme numerique du Parquet et contribuez a la modernisation de l\'administration judiciaire du Royaume'
              }
            </p>
            <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary font-semibold rounded-xl hover:bg-gray-50 transition-all shadow-lg hover:shadow-xl">
              {currentLang === 'ar' ? 'إنشاء حساب مجاني' : 'Creer un compte gratuitement'}
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* PIED DE PAGE AVEC BG-FOOTER */}
      {/* ============================================================ */}
     {/* PIED DE PAGE AVEC BG-FOOTER */}
{/* PIED DE PAGE AVEC BG-FOOTER */}
    <footer className="relative text-white min-h-[400px]">
      {/* Image de fond répétée en taille normale */}
      <div 
        className="absolute inset-0 bg-repeat"
        style={{ backgroundImage: `url(${bgFooter})` }}
      />
      
      {/* Contenu directement sur l'image */}
      <div className="relative z-10 px-6 py-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Colonne 1 : À propos */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <Scale className="w-5 h-5 text-white" />
                </div>
                <span className="text-lg font-semibold text-white drop-shadow-md">PREP</span>
              </div>
              <p className="text-white/90 text-sm leading-relaxed max-w-md drop-shadow-md">
                {currentLang === 'ar' 
                  ? 'منصة الطلبات الإلكترونية للنيابة العامة - حل رقمي متكامل لإدارة المراسلات القضائية'
                  : 'Plateforme des Requisitions Electroniques du Parquet - Solution numerique integree'
                }
              </p>
            </div>
            
            {/* Colonne 2 : Contact */}
            <div className={isRTL ? 'md:text-right' : 'md:text-left'}>
              <h4 className="font-semibold text-white mb-4 text-lg drop-shadow-md">
                {currentLang === 'ar' ? 'معلومات الاتصال' : 'Coordonnees'}
              </h4>
              <div className="space-y-3 text-white/80 text-sm">
                <div className="flex items-start gap-3">
                  <Building2 className="w-5 h-5 text-white/70 flex-shrink-0 mt-0.5" />
                  <span className="drop-shadow-md">
                    {currentLang === 'ar' 
                      ? 'وزارة العدل - المملكة المغربية'
                      : 'Ministere de la Justice - Royaume du Maroc'
                    }
                  </span>
                </div>
                <p className="flex items-center gap-3 drop-shadow-md">
                  <span>✉</span>
                  contact@prep.ma
                </p>
              </div>
            </div>
          </div>
          
          {/* Séparateur */}
          <div className="border-t border-white/20 pt-8 text-center">
            <p className="text-sm text-white/70 drop-shadow-md">
              © {new Date().getFullYear()} PREP - {currentLang === 'ar' ? 'جميع الحقوق محفوظة' : 'Tous droits reserves'}
            </p>
          </div>
        </div>
      </div>
    </footer>
    </div>
  );
};

export default Home;