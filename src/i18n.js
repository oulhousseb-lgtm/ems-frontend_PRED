// ============================================================
// FICHIER : src/i18n.js
// DESCRIPTION : Configuration complète de i18next
// ============================================================

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  fr: {
    translation: {
      // ============================================================
      // NAVIGATION
      // ============================================================
      login: 'Se connecter',
      register: 'Créer un compte',
      logout: 'Déconnexion',
      dashboard: 'Tableau de bord',
      profile: 'Mon profil',
      home: 'Accueil',

      // ============================================================
      // INSCRIPTION - ÉTAPES
      // ============================================================
      create_account: 'Créer un compte',
      step_identity: 'Identité',
      step_personal: 'Informations personnelles',
      step_security: 'Sécurité',
      continue: 'Continuer',
      back: 'Retour',
      register_button: 'Créer mon compte',
      already_account: 'Déjà un compte ?',
      login_link: 'Se connecter',

      // ============================================================
      // INSCRIPTION - IDENTITÉ
      // ============================================================
      civil_status_fr: 'État civil (Français)',
      last_name_fr: 'Nom',
      first_name_fr: 'Prénom',
      civil_status_ar: 'الحالة المدنية (العربية)',
      last_name_ar: 'الاسم العائلي',
      first_name_ar: 'الاسم الشخصي',

      // ============================================================
      // INSCRIPTION - INFORMATIONS PERSONNELLES
      // ============================================================
      cin: 'N° CIN',
      phone: 'Téléphone',
      genre: 'Genre',
      male: 'Homme',
      female: 'Femme',
      birth_date: 'Date de naissance',
      birth_place_fr: 'Lieu de naissance (Français)',
      birth_place_ar: 'مكان الازدياد (عربية)',
      marital_status: 'Situation familiale',
      single: 'Célibataire',
      married: 'Marié(e)',
      divorced: 'Divorcé(e)',
      widowed: 'Veuf/Veuve',
      profession_fr: 'Profession (Français)',
      profession_ar: 'المهنة (عربية)',
      address_fr: 'Adresse (Français)',
      address_ar: 'العنوان (عربية)',

      // ============================================================
      // INSCRIPTION - SÉCURITÉ
      // ============================================================
      email: 'Adresse email',
      email_placeholder: 'exemple@domaine.com',
      password: 'Mot de passe',
      confirm_password: 'Confirmation du mot de passe',
      accept_cgu: "J'accepte les conditions générales d'utilisation",
      data_protection: "Protection des données personnelles : Conformément à la loi n°09/08, vos données ne seront pas utilisées à d'autres fins.",
      terms_and_conditions: "conditions générales d'utilisation",

      // ============================================================
      // VALIDATION
      // ============================================================
      cgu_required: 'Vous devez accepter les conditions générales',
      password_mismatch: 'Les mots de passe ne correspondent pas',
      password_too_short: 'Le mot de passe doit contenir au moins 6 caractères',
      register_success: 'Inscription réussie ! Vous pouvez maintenant vous connecter',
      register_error: "Erreur lors de l'inscription",
      loading: 'Chargement...',
      champs_obligatoires: 'Veuillez remplir tous les champs obligatoires',

      // ============================================================
      // PAGE D'ACCUEIL
      // ============================================================
      official_platform: 'Plateforme Officielle du Ministère de la Justice',
      hero_title: 'Déposez vos recours en ligne',
      hero_title_highlight: 'en toute simplicité',
      hero_subtitle: 'La Plateforme de Recours Électronique à Distance vous permet de suivre vos dossiers judiciaires 24h/24 et 7j/7 en toute sécurité.',
      start_now: 'Commencer maintenant',
      learn_more: 'En savoir plus',
      features_title: 'Pourquoi choisir PRED ?',
      features_subtitle: 'Une plateforme moderne et sécurisée pour tous vos recours judiciaires',
      cta_title: 'Prêt à déposer votre recours ?',
      cta_subtitle: 'Rejoignez les milliers de justiciables qui utilisent PRED',
      create_account_now: 'Créer un compte gratuitement',

      // ============================================================
      // DASHBOARD
      // ============================================================
      welcome_back: 'Bonjour',
      dashboard_subtitle: 'Gérez vos recours et suivez leur évolution',
      total_recours: 'Total recours',
      in_progress: 'En cours',
      accepted: 'Acceptés',
      pending: 'En attente',
      recent_recours: 'Recours récents',
      view_all: 'Voir tout',
      reference: 'Référence',
      juridiction: 'Juridiction',
      date: 'Date',
      status: 'Statut',
      actions: 'Actions',
      no_recours: 'Aucun recours pour le moment',
      create_first_recours: 'Créer mon premier recours',
      my_recours: 'Mes recours',
      new_recours: 'Nouveau recours',
      view_details: 'Voir les détails',

      // ============================================================
      // STATUTS
      // ============================================================
      brouillon: 'Brouillon',
      depose: 'Déposé',
      en_cours: 'En cours',
      complet: 'Complet',
      rejete: 'Rejeté',

      // ============================================================
      // CONNEXION
      // ============================================================
      login_title: 'Connexion à votre compte',
      forgot_password: 'Mot de passe oublié ?',
      login_button: 'Se connecter',
      no_account: 'Pas encore de compte ?',
      platform_subtitle: 'Plateforme de Recours Électronique à Distance',
      ministry_justice: 'Ministère de la Justice - Royaume du Maroc',

      // ============================================================
      // MOT DE PASSE OUBLIÉ
      // ============================================================
      forgot_password_title: 'Mot de passe oublié',
      forgot_password_desc: 'Entrez votre adresse email pour recevoir un lien de réinitialisation',
      send_link: 'Envoyer le lien',
      sending: 'Envoi...',
      email_sent: 'Un email de réinitialisation a été envoyé',
      email_sent_desc: 'Un email a été envoyé à',
      check_spam: 'Vérifiez également votre dossier spam si vous ne le trouvez pas.',
      back_to_login: 'Retour à la connexion',
      email_error: "Erreur lors de l'envoi de l'email",

      // ============================================================
      // RÔLES
      // ============================================================
      role_avocat: 'Avocat',
      role_justiciable: 'Justiciable',
      role_greffier: 'Greffier',
      role_admin: 'Administrateur',

      // ============================================================
      // RECOURS - CRÉATION (ÉTAPES)
      // ============================================================
      new_recours_title: 'Nouveau recours',
      new_recours_subtitle: 'Remplissez le formulaire pour déposer un nouveau recours',
      step_general_info: 'Informations générales',
      step_parties: 'Parties',
      step_means_validation: 'Moyens et validation',

      // ============================================================
      // RECOURS - ÉTAPE 1 : INFORMATIONS GÉNÉRALES
      // ============================================================
      type_recours: 'Type de recours',
      select_type: 'Sélectionnez un type',
      select_type_required: 'Veuillez sélectionner un type de recours',
      numero_decision: 'Numéro de décision attaquée',
      date_decision: 'Date de décision',
      juridiction_fr: 'Juridiction (Français)',
      juridiction_ar: 'المحكمة (العربية)',
      chambre: 'Chambre',
      date_audience: "Date d'audience (si connue)",

      // ============================================================
      // RECOURS - ÉTAPE 2 : PARTIES
      // ============================================================
      appelants_title: 'Appelants',
      accuses_title: 'Accusés',
      temoins_title: 'Témoins',
      no_appelant: "Aucun appelant ajouté. Cliquez sur \"Ajouter\" pour commencer.",
      no_accuse: 'Aucun accusé ajouté.',
      no_temoin: 'Aucun témoin ajouté.',
      add_appelant: 'Ajouter un appelant',
      add_accuse: 'Ajouter un accusé',
      add_temoin: 'Ajouter un témoin',
      appelant_added: 'Appelant ajouté',
      appelle_deleted: 'Appelant supprimé',
      accused_added: 'Accusé ajouté',
      accused_deleted: 'Accusé supprimé',
      witness_added: 'Témoin ajouté',
      witness_deleted: 'Témoin supprimé',

      // ============================================================
      // RECOURS - CHAMPS COMMUNS DES PARTIES
      // ============================================================
      major_person: 'Personne majeure',
      cin_label: 'CIN',
      cin_required_majeur: 'Le CIN est obligatoire pour les personnes majeures',
      name_firstname_required: 'Le nom et prénom sont obligatoires',
      genre_label: 'Genre',
      date_naissance: 'Date de naissance',
      lieu_naissance_fr: 'Lieu de naissance (FR)',
      lieu_naissance_ar: 'مكان الازدياد (AR)',
      qualite_fr: 'Qualité (FR)',
      qualite_ar: 'الصفة (AR)',
      situation_penale: 'Situation pénale',
      libre: 'Libre',
      detenu: 'Détenu',
      controle_judiciaire: 'Sous contrôle judiciaire',
      lieu_detention: 'Lieu de détention',
      qualification_fr: 'Qualification (FR)',
      qualification_ar: 'التكييف (AR)',
      telephone: 'Téléphone',
      temoignage_fr: 'Témoignage (FR)',
      temoignage_ar: 'الشهادة (AR)',

      // ============================================================
      // RECOURS - ÉTAPE 3 : MOYENS ET VALIDATION
      // ============================================================
      moyens_recours_fr: 'Moyens de recours (Français)',
      moyens_recours_ar: 'أسباب الطعن (العربية)',
      fichier_moyens: 'Fichier des moyens (PDF)',
      resume_recours: 'Résumé du recours',
      summary_type: 'Type',
      summary_decision: 'Décision attaquée',
      summary_juridiction: 'Juridiction',
      summary_appelants: 'Appelants',
      summary_accuses: 'Accusés',
      summary_temoins: 'Témoins',

      // ============================================================
      // RECOURS - ACTIONS
      // ============================================================
      create_recours: 'Déposer le recours',
      creating: 'Création...',
      recours_created: 'Recours créé avec succès !',
      recours_error: 'Erreur lors de la création du recours',
      save_draft: 'Enregistrer brouillon',
      confirm_delete: 'Confirmer la suppression',
      cancel: 'Annuler',
      add: 'Ajouter',

      // ============================================================
      // DIVERS
      // ============================================================
      terms: 'Conditions générales',
      privacy: 'Confidentialité',
      contact: 'Contact',

      login_subtitle: 'Connectez-vous à votre espace personnel',
      fill_all_fields: 'Veuillez remplir tous les champs.',
      server_error: 'Service momentanément indisponible.',

      forgot_password_title: 'Mot de passe oublié',
      forgot_password_desc: 'Entrez votre adresse email pour recevoir un lien de réinitialisation',
      send_link: 'Envoyer le lien',
      sending: 'Envoi en cours...',
      email_sent: 'Email envoyé avec succès',
      email_sent_desc: 'Un email de réinitialisation a été envoyé à',
      check_spam: 'Vérifiez également votre dossier spam si vous ne le trouvez pas.',
      back_to_login: 'Retour à la connexion',
      email_error: 'Erreur lors de l\'envoi de l\'email',
    },
  },

  ar: {
    translation: {
      // ============================================================
      // NAVIGATION
      // ============================================================
      login: 'تسجيل الدخول',
      register: 'إنشاء حساب',
      logout: 'تسجيل الخروج',
      dashboard: 'لوحة التحكم',
      profile: 'الملف الشخصي',
      home: 'الرئيسية',

      // ============================================================
      // INSCRIPTION - ÉTAPES
      // ============================================================
      create_account: 'إنشاء حساب',
      step_identity: 'الهوية',
      step_personal: 'المعلومات الشخصية',
      step_security: 'الأمان',
      continue: 'متابعة',
      back: 'رجوع',
      register_button: 'إنشاء حسابي',
      already_account: 'لديك حساب بالفعل؟',
      login_link: 'تسجيل الدخول',

      // ============================================================
      // INSCRIPTION - IDENTITÉ
      // ============================================================
      civil_status_fr: 'الحالة المدنية (بالفرنسية)',
      last_name_fr: 'اللقب',
      first_name_fr: 'الاسم',
      civil_status_ar: 'الحالة المدنية (بالعربية)',
      last_name_ar: 'الاسم العائلي',
      first_name_ar: 'الاسم الشخصي',

      // ============================================================
      // INSCRIPTION - INFORMATIONS PERSONNELLES
      // ============================================================
      cin: 'رقم البطاقة الوطنية',
      phone: 'رقم الهاتف',
      genre: 'الجنس',
      male: 'ذكر',
      female: 'أنثى',
      birth_date: 'تاريخ الازدياد',
      birth_place_fr: 'مكان الازدياد (بالفرنسية)',
      birth_place_ar: 'مكان الازدياد (بالعربية)',
      marital_status: 'الحالة العائلية',
      single: 'عازب(ة)',
      married: 'متزوج(ة)',
      divorced: 'مطلق(ة)',
      widowed: 'أرمل(ة)',
      profession_fr: 'المهنة (بالفرنسية)',
      profession_ar: 'المهنة (بالعربية)',
      address_fr: 'العنوان (بالفرنسية)',
      address_ar: 'العنوان (بالعربية)',

      // ============================================================
      // INSCRIPTION - SÉCURITÉ
      // ============================================================
      email: 'البريد الإلكتروني',
      email_placeholder: 'مثال@domain.com',
      password: 'كلمة المرور',
      confirm_password: 'تأكيد كلمة المرور',
      accept_cgu: 'أوافق على الشروط العامة للاستخدام',
      data_protection: 'حماية المعطيات الشخصية: طبقاً للقانون رقم 09-08، لن يتم استخدام معطياتكم لأغراض أخرى.',
      terms_and_conditions: 'الشروط العامة للاستخدام',

      // ============================================================
      // VALIDATION
      // ============================================================
      cgu_required: 'يجب الموافقة على الشروط العامة',
      password_mismatch: 'كلمات المرور غير متطابقة',
      password_too_short: 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل',
      register_success: 'تم التسجيل بنجاح! يمكنكم الآن تسجيل الدخول',
      register_error: 'خطأ أثناء التسجيل',
      loading: 'جاري التحميل...',
      champs_obligatoires: 'يرجى ملء جميع الحقول الإلزامية',

      // ============================================================
      // PAGE D'ACCUEIL
      // ============================================================
      official_platform: 'المنصة الرسمية لوزارة العدل',
      hero_title: 'قدموا طعونكم عبر الإنترنت',
      hero_title_highlight: 'بكل سهولة',
      hero_subtitle: 'منصة الطعون الإلكترونية عن بعد تتيح لكم متابعة ملفاتكم القضائية على مدار الساعة وبأمان تام',
      start_now: 'ابدأ الآن',
      learn_more: 'اعرف المزيد',
      features_title: 'لماذا تختار PRED؟',
      features_subtitle: 'منصة عصرية وآمنة لجميع طعونكم القضائية',
      cta_title: 'هل أنتم مستعدون لإيداع طعنكم؟',
      cta_subtitle: 'انضموا إلى آلاف المتقاضين الذين يستخدمون PRED',
      create_account_now: 'أنشئ حساباً مجاناً',

      // ============================================================
      // DASHBOARD
      // ============================================================
      welcome_back: 'مرحباً',
      dashboard_subtitle: 'أديروا طعونكم وتتبعوا تطورها',
      total_recours: 'مجموع الطعون',
      in_progress: 'قيد المعالجة',
      accepted: 'مقبولة',
      pending: 'قيد الانتظار',
      recent_recours: 'الطعون الأخيرة',
      view_all: 'عرض الكل',
      reference: 'المرجع',
      juridiction: 'المحكمة',
      date: 'التاريخ',
      status: 'الحالة',
      actions: 'إجراءات',
      no_recours: 'لا توجد طعون حالياً',
      create_first_recours: 'إنشاء أول طعن',
      my_recours: 'طعوني',
      new_recours: 'طعن جديد',
      view_details: 'عرض التفاصيل',

      // ============================================================
      // STATUTS
      // ============================================================
      brouillon: 'مسودة',
      depose: 'مودع',
      en_cours: 'قيد الدراسة',
      complet: 'مكتمل',
      rejete: 'مرفوض',

      // ============================================================
      // CONNEXION
      // ============================================================
      login_title: 'تسجيل الدخول إلى حسابكم',
      forgot_password: 'هل نسيت كلمة المرور؟',
      login_button: 'تسجيل الدخول',
      no_account: 'ليس لديكم حساب؟',
      platform_subtitle: 'منصة الطعون الإلكترونية عن بعد',
      ministry_justice: 'وزارة العدل - المملكة المغربية',

      // ============================================================
      // MOT DE PASSE OUBLIÉ
      // ============================================================
      forgot_password_title: 'نسيت كلمة المرور',
      forgot_password_desc: 'أدخلوا بريدكم الإلكتروني لتلقي رابط إعادة التعيين',
      send_link: 'إرسال الرابط',
      sending: 'جاري الإرسال...',
      email_sent: 'تم إرسال بريد إلكتروني لإعادة التعيين',
      email_sent_desc: 'تم إرسال بريد إلكتروني إلى',
      check_spam: 'تحققوا من مجلد البريد العشوائي إذا لم تجدوه',
      back_to_login: 'العودة إلى تسجيل الدخول',
      email_error: 'خطأ في إرسال البريد الإلكتروني',

      // ============================================================
      // RÔLES
      // ============================================================
      role_avocat: 'محام',
      role_justiciable: 'متقاضي',
      role_greffier: 'كاتب ضبط',
      role_admin: 'مدير',

      // ============================================================
      // RECOURS - CRÉATION (ÉTAPES)
      // ============================================================
      new_recours_title: 'طعن جديد',
      new_recours_subtitle: 'املأ النموذج لإيداع طعن جديد',
      step_general_info: 'معلومات عامة',
      step_parties: 'الأطراف',
      step_means_validation: 'الأسباب والتأكيد',

      // ============================================================
      // RECOURS - ÉTAPE 1 : INFORMATIONS GÉNÉRALES
      // ============================================================
      type_recours: 'نوع الطعن',
      select_type: 'اختر نوعاً',
      select_type_required: 'يرجى اختيار نوع الطعن',
      numero_decision: 'رقم القرار المطعون فيه',
      date_decision: 'تاريخ القرار',
      juridiction_fr: 'المحكمة (بالفرنسية)',
      juridiction_ar: 'المحكمة (بالعربية)',
      chambre: 'الغرفة',
      date_audience: 'تاريخ الجلسة (إن وجد)',

      // ============================================================
      // RECOURS - ÉTAPE 2 : PARTIES
      // ============================================================
      appelants_title: 'المستأنفون',
      accuses_title: 'المتهمون',
      temoins_title: 'الشهود',
      no_appelant: 'لم تتم إضافة أي مستأنف. انقر على "إضافة" للبدء.',
      no_accuse: 'لم تتم إضافة أي متهم.',
      no_temoin: 'لم تتم إضافة أي شاهد.',
      add_appelant: 'إضافة مستأنف',
      add_accuse: 'إضافة متهم',
      add_temoin: 'إضافة شاهد',
      appelant_added: 'تمت إضافة المستأنف',
      appelle_deleted: 'تم حذف المستأنف',
      accused_added: 'تمت إضافة المتهم',
      accused_deleted: 'تم حذف المتهم',
      witness_added: 'تمت إضافة الشاهد',
      witness_deleted: 'تم حذف الشاهد',

      // ============================================================
      // RECOURS - CHAMPS COMMUNS DES PARTIES
      // ============================================================
      major_person: 'شخص بالغ',
      cin_label: 'البطاقة الوطنية',
      cin_required_majeur: 'البطاقة الوطنية إجبارية للأشخاص البالغين',
      name_firstname_required: 'الاسم الشخصي والعائلي إجباريان',
      genre_label: 'الجنس',
      date_naissance: 'تاريخ الازدياد',
      lieu_naissance_fr: 'مكان الازدياد (FR)',
      lieu_naissance_ar: 'مكان الازدياد (AR)',
      qualite_fr: 'الصفة (FR)',
      qualite_ar: 'الصفة (AR)',
      situation_penale: 'الوضعية الجنائية',
      libre: 'حر',
      detenu: 'معتقل',
      controle_judiciaire: 'تحت المراقبة القضائية',
      lieu_detention: 'مكان الاعتقال',
      qualification_fr: 'التكييف (FR)',
      qualification_ar: 'التكييف (AR)',
      telephone: 'الهاتف',
      temoignage_fr: 'الشهادة (FR)',
      temoignage_ar: 'الشهادة (AR)',

      // ============================================================
      // RECOURS - ÉTAPE 3 : MOYENS ET VALIDATION
      // ============================================================
      moyens_recours_fr: 'أسباب الطعن (بالفرنسية)',
      moyens_recours_ar: 'أسباب الطعن (بالعربية)',
      fichier_moyens: 'ملف الأسباب (PDF)',
      resume_recours: 'ملخص الطعن',
      summary_type: 'النوع',
      summary_decision: 'القرار المطعون فيه',
      summary_juridiction: 'المحكمة',
      summary_appelants: 'المستأنفون',
      summary_accuses: 'المتهمون',
      summary_temoins: 'الشهود',

      // ============================================================
      // RECOURS - ACTIONS
      // ============================================================
      create_recours: 'إيداع الطعن',
      creating: 'جاري الإنشاء...',
      recours_created: 'تم إيداع الطعن بنجاح!',
      recours_error: 'خطأ أثناء إيداع الطعن',
      save_draft: 'حفظ كمسودة',
      confirm_delete: 'تأكيد الحذف',
      cancel: 'إلغاء',
      add: 'إضافة',

      // ============================================================
      // DIVERS
      // ============================================================
      terms: 'الشروط العامة',
      privacy: 'الخصوصية',
      contact: 'اتصل بنا',

      login_subtitle: 'سجلوا دخولكم إلى فضاءكم الشخصي',
      fill_all_fields: 'يرجى ملء جميع الحقول.',
      server_error: 'الخدمة غير متاحة مؤقتاً.',  

      forgot_password_title: 'نسيت كلمة المرور',
      forgot_password_desc: 'أدخلوا بريدكم الإلكتروني لتلقي رابط إعادة التعيين',
      send_link: 'إرسال الرابط',
      sending: 'جاري الإرسال...',
      email_sent: 'تم إرسال البريد الإلكتروني',
      email_sent_desc: 'تم إرسال بريد إلكتروني لإعادة التعيين إلى',
      check_spam: 'تحققوا من مجلد البريد العشوائي إذا لم تجدوه',
      back_to_login: 'العودة إلى تسجيل الدخول',
      email_error: 'خطأ في إرسال البريد الإلكتروني',
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'fr',
    lng: localStorage.getItem('language') || 'fr',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

// Définir la direction du document au chargement
const currentLang = i18n.language;
document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
document.documentElement.lang = currentLang;

export default i18n;