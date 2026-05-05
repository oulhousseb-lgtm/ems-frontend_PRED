// ============================================================
// FICHIER : src/services/api.js
// AJOUT UNIQUEMENT : createDossier dans recoursAPI
// ============================================================

import axios from 'axios';

// ============================================================
// CONSTANTES DE CONFIGURATION
// ============================================================

const API_URL = '/api';
const REQUEST_TIMEOUT = 30000;

// ============================================================
// INSTANCE AXIOS PRINCIPALE
// ============================================================

const api = axios.create({
  baseURL: API_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ============================================================
// INTERCEPTEUR REQUETE - Ajout du token JWT
// ============================================================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// INTERCEPTEUR REPONSE - Gestion 401 et extraction données
// ============================================================

api.interceptors.response.use(
  (response) => {
    // Normaliser la réponse pour NewRecours.jsx
    if (response.data && response.data.data !== undefined) {
      response.data = response.data.data;
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================================================
// API D'AUTHENTIFICATION
// ============================================================

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  checkEmail: (email) => api.get(`/auth/check-email?email=${email}`),
  checkCin: (cin) => api.get(`/auth/check-cin?cin=${cin}`),
};

// ============================================================
// API DES RECOURS (JUSTICIABLE & AVOCAT)
// Compatible avec RecoursController.java (Spring Boot)
// ============================================================

export const recoursAPI = {
  // Créer un recours complet (POST /api/recours)
  create: (data) => {
    const payload = {
      typeRecoursId: data.typeRecoursId,
      numeroDecisionAttaque: data.numeroDecisionAttaque || data.numeroRecours,
      dateDecisionAttaque: data.dateDecisionAttaque,
      juridictionSourceFr: data.juridictionSourceFr || '',
      juridictionSourceAr: data.juridictionSourceAr || '',
      moyensRecoursFr: data.moyensRecoursFr,
      moyensRecoursAr: data.moyensRecoursAr || '',
      chambre: data.chambre || null,
      appelants: (data.appelants || []).map(a => ({
        cin: a.cin || null,
        nomFr: a.nomFr,
        prenomFr: a.prenomFr,
        nomAr: a.nomAr || '',
        prenomAr: a.prenomAr || '',
        genre: a.genre || 'HOMME',
        dateNaissance: a.dateNaissance || null,
        lieuNaissanceFr: a.lieuNaissanceFr || null,
        lieuNaissanceAr: a.lieuNaissanceAr || null,
        situationFamiliale: a.situationFamiliale || 'CELIBATAIRE',
        professionFr: a.professionFr || null,
        professionAr: a.professionAr || null,
        adresseFr: a.adresseFr || null,
        adresseAr: a.adresseAr || null,
        estMajeur: a.estMajeur !== false,
        qualiteFr: a.qualiteFr || 'Appelant principal',
        qualiteAr: a.qualiteAr || 'مستأنف رئيسي'
      })),
      accuses: (data.accuses || []).map(a => ({
        cin: a.cin || null,
        nomFr: a.nomFr,
        prenomFr: a.prenomFr,
        nomAr: a.nomAr || '',
        prenomAr: a.prenomAr || '',
        genre: a.genre || 'HOMME',
        dateNaissance: a.dateNaissance || null,
        lieuNaissanceFr: a.lieuNaissanceFr || null,
        lieuNaissanceAr: a.lieuNaissanceAr || null,
        situationFamiliale: a.situationFamiliale || 'CELIBATAIRE',
        professionFr: a.professionFr || null,
        professionAr: a.professionAr || null,
        adresseFr: a.adresseFr || null,
        adresseAr: a.adresseAr || null,
        estMajeur: a.estMajeur !== false,
        situationPenale: a.situationPenale || 'LIBRE',
        lieuDetention: a.lieuDetention || null,
        qualificationFr: a.qualificationFr || null,
        qualificationAr: a.qualificationAr || null
      })),
      temoins: (data.temoins || []).map(t => ({
        cin: t.cin || null,
        nomFr: t.nomFr,
        prenomFr: t.prenomFr,
        nomAr: t.nomAr || '',
        prenomAr: t.prenomAr || '',
        professionFr: t.professionFr || null,
        professionAr: t.professionAr || null,
        adresseFr: t.adresseFr || null,
        adresseAr: t.adresseAr || null,
        telephone: t.telephone || null,
        temoignageFr: t.temoignageFr || null,
        temoignageAr: t.temoignageAr || null
      }))
    };
    return api.post('/recours', payload);
  },

  // ============================================================
  // NOUVEAU : Créer un dossier contenant plusieurs affaires
  // POST /api/dossiers
  // ============================================================
  createDossier: (titreFr, titreAr, affaires) => {
    const payload = {
      titreFr: titreFr || 'Dossier multi-affaires',
      titreAr: titreAr || 'ملف متعدد القضايا',
      affaires: affaires.map(affaire => ({
        typeRecoursId: affaire.typeRecoursId,
        numeroSequentiel: affaire.numeroSequentiel,
        codeRecours: affaire.codeRecours,
        anneeDecision: affaire.anneeDecision,
        dateDecisionAttaque: affaire.dateDecisionAttaque,
        juridictionSourceFr: affaire.juridictionSourceFr || '',
        juridictionSourceAr: affaire.juridictionSourceAr || '',
        moyensRecoursFr: affaire.moyensRecoursFr,
        moyensRecoursAr: affaire.moyensRecoursAr || '',
        chambre: affaire.chambre || null,
        appelants: (affaire.appelants || []).map(({ id, ...app }) => app),
        accuses: (affaire.accuses || []).map(({ id, ...acc }) => acc),
        temoins: (affaire.temoins || []).map(({ id, ...tem }) => tem)
      }))
    };
    return api.post('/dossiers', payload);
  },

  // Récupérer tous les recours de l'utilisateur
  getAll: () => api.get('/recours'),

  // Récupérer un recours par ID
  getById: (id) => api.get(`/recours/${id}`),

  // Mettre à jour un recours
  update: (id, data) => api.put(`/recours/${id}`, data),

  // Supprimer un recours
  delete: (id) => api.delete(`/recours/${id}`),

  // Upload de pièce jointe
  uploadPiece: (id, formData) => api.post(`/recours/${id}/pieces`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),

  // Récupérer les pièces d'un recours
  getPieces: (id) => api.get(`/recours/${id}/pieces`),

  // Supprimer une pièce
  deletePiece: (pieceId) => api.delete(`/recours/pieces/${pieceId}`),

  // Récupérer par numéro de recours
  getByNumero: (numero) => api.get(`/recours/numero/${encodeURIComponent(numero)}`),

  // Récupérer par statut
  getByStatut: (statut) => api.get(`/recours/statut/${statut}`),

  // Statistiques utilisateur
  getStatistiques: () => api.get('/recours/statistiques'),
};

// ============================================================
// API DES TYPES DE RECOURS
// Compatible avec TypeRecoursService.java
// ============================================================

export const typesAPI = {
  getAll: () => api.get('/admin/types-recours/actifs'),
  getAllAdmin: () => api.get('/admin/types-recours'),
  getById: (id) => api.get(`/admin/types-recours/${id}`),
  getByCategorie: (categorie) => api.get(`/admin/types-recours/categorie/${encodeURIComponent(categorie)}`),
  getByCode: (code) => api.get(`/admin/types-recours/code/${code}`),
};

// ============================================================
// API DES NOTIFICATIONS
// ============================================================

export const notificationsAPI = {
  getAll: (page = 1, limit = 20) => api.get(`/notifications?page=${page}&limit=${limit}`),
  getUnread: () => api.get('/notifications/unread'),
  getUnreadCount: () => api.get('/notifications/unread/count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// ============================================================
// API D'ADMINISTRATION
// ============================================================

export const adminAPI = {
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  getUser: (id) => api.get(`/admin/users/${id}`),
  getUsersByRole: (role) => api.get(`/admin/users/role/${role}`),
  createUser: (data, role) => api.post(`/admin/users?role=${role}`, data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  activateUser: (id) => api.put(`/admin/users/${id}/activate`),
  deactivateUser: (id) => api.put(`/admin/users/${id}/deactivate`),
  changeUserRole: (id, role) => api.put(`/admin/users/${id}/role?newRole=${role}`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getTypesRecours: () => api.get('/admin/types-recours'),
  getActiveTypesRecours: () => api.get('/admin/types-recours/actifs'),
  getTypeRecours: (id) => api.get(`/admin/types-recours/${id}`),
  createTypeRecours: (data) => api.post('/admin/types-recours', data),
  updateTypeRecours: (id, data) => api.put(`/admin/types-recours/${id}`, data),
  activateTypeRecours: (id) => api.put(`/admin/types-recours/${id}/activate`),
  deactivateTypeRecours: (id) => api.put(`/admin/types-recours/${id}/deactivate`),
  deleteTypeRecours: (id) => api.delete(`/admin/types-recours/${id}`),
  getStatistiques: () => api.get('/admin/statistiques'),
  getStatistiquesByPeriod: (debut, fin) => api.get(`/admin/statistiques/period?debut=${debut}&fin=${fin}`),
  getDashboard: () => api.get('/admin/dashboard'),
  getAuditLogs: (params = {}) => api.get('/admin/audit-logs', { params }),
  getAuditLogsByUser: (userId) => api.get(`/admin/audit-logs/user/${userId}`),
  getAuditLogsByAction: (action) => api.get(`/admin/audit-logs/action/${action}`),
  getConfigurations: () => api.get('/admin/configurations'),
  updateConfiguration: (cle, valeur) => api.put(`/admin/configurations/${cle}`, { valeur }),
};

// ============================================================
// API DU GREFFIER
// ============================================================

export const greffierAPI = {
  getAllRecours: (params = {}) => api.get('/recours/all', { params }),
  getRecoursEnAttente: () => api.get('/greffier/recours/en-attente'),
  getRecoursDetail: (id) => api.get(`/recours/${id}`),
  changerStatut: (id, data) => api.put(`/recours/${id}/statut`, data),
  ajouterNotes: (id, notes) => api.put(`/recours/${id}/notes`, { notesInternes: notes }),
  demanderPieces: (id, data) => api.post(`/greffier/recours/${id}/demande-pieces`, data),
  getDemandesEnAttente: () => api.get('/greffier/demandes/en-attente'),
  getDemandesExpirees: () => api.get('/greffier/demandes/expirees'),
  marquerDemandeSatisfaite: (id) => api.put(`/greffier/demandes/${id}/satisfaite`),
  getStatistiques: () => api.get('/greffier/statistiques'),
  getTableauDeBord: () => api.get('/greffier/dashboard'),
  rechercheAvancee: (params) => api.get('/recours/search', { params }),
};

// ============================================================
// FONCTIONS UTILITAIRES
// ============================================================

export const getErrorMessage = (error, locale = 'fr') => {
  const messages = locale === 'ar' ? {
    network: 'خطأ في الاتصال. يرجى التحقق من شبكة الإنترنت.',
    timeout: 'انتهت مهلة الاتصال. يرجى المحاولة مرة أخرى.',
    server: 'خطأ داخلي في الخادم. يرجى المحاولة لاحقاً.',
    unauthorized: 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.',
    forbidden: 'وصول غير مصرح به. لا تملك الصلاحيات اللازمة.',
    notFound: 'المورد غير موجود.',
    conflict: 'هذا المورد موجود مسبقاً.',
    validation: 'بيانات غير صالحة. يرجى التحقق من الحقول.',
    default: 'حدث خطأ غير متوقع.',
  } : {
    network: 'Erreur de connexion. Veuillez vérifier votre réseau.',
    timeout: 'Délai de réponse dépassé. Veuillez réessayer.',
    server: 'Erreur interne du serveur. Veuillez réessayer plus tard.',
    unauthorized: 'Session expirée. Veuillez vous reconnecter.',
    forbidden: 'Accès non autorisé.',
    notFound: 'Ressource non trouvée.',
    conflict: 'Cette ressource existe déjà.',
    validation: 'Données invalides.',
    default: 'Une erreur inattendue est survenue.',
  };

  if (error.code === 'ERR_NETWORK') return messages.network;
  if (error.code === 'ECONNABORTED') return messages.timeout;
  
  const status = error.response?.status;
  switch (status) {
    case 401: return messages.unauthorized;
    case 403: return messages.forbidden;
    case 404: return messages.notFound;
    case 409: return messages.conflict;
    case 422: return messages.validation;
    case 500: return messages.server;
    default: return error.response?.data?.message || error.response?.data?.error || messages.default;
  }
};

// ============================================================
// EXPORT PAR DEFAUT
// ============================================================

export default api;