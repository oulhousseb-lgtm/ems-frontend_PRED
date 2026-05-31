// ============================================================
// FICHIER : src/components/Admin/UsersList.jsx
// DESCRIPTION : Gestion des utilisateurs - Création + Actions textuelles
// MODIFIÉ : Suppression du rôle MAGISTRAT
// ============================================================

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { 
  Shield, Users, FileText, Settings, TrendingUp, Database, LogOut, LayoutDashboard,
  Search, Eye, Edit, Trash2, CheckCircle, XCircle, UserPlus,
  RefreshCw, Mail, Calendar, UserCheck, UserX, FileSearch, AlertCircle,
  Save, X, Hash, Phone, User
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const UsersList = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal création utilisateur
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [newUser, setNewUser] = useState({
    email: '', motDePasse: '', telephone: '', cin: '',
    nomFr: '', prenomFr: '', nomAr: '', prenomAr: '',
    genre: 'HOMME', dateNaissance: '', lieuNaissanceFr: '', lieuNaissanceAr: '',
    situationFamiliale: 'CELIBATAIRE', professionFr: '', professionAr: '',
    adresseFr: '', adresseAr: '', estMajeur: true, role: 'JUSTICIABLE'
  });
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [changingRole, setChangingRole] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  // ============================================================
  // CHARGEMENT
  // ============================================================
  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminAPI.getUsers();
      let userList = [];
      if (Array.isArray(response.data)) userList = response.data;
      else if (response.data?.content) userList = response.data.content;
      else if (response.data?.data) userList = response.data.data;
      setUsers(userList);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 
        (currentLang === 'ar' ? 'تعذر تحميل قائمة المستخدمين' : 'Impossible de charger la liste des utilisateurs'));
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // CRÉATION D'UTILISATEUR
  // ============================================================
  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.motDePasse || !newUser.nomFr || !newUser.prenomFr || !newUser.nomAr || !newUser.prenomAr) {
      setCreateError(currentLang === 'ar' ? 'جميع الحقول المطلوبة إجبارية' : 'Tous les champs requis sont obligatoires');
      return;
    }
    if (newUser.motDePasse.length < 6) {
      setCreateError(currentLang === 'ar' ? 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' : 'Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    try {
      setCreating(true);
      setCreateError('');
      await adminAPI.createUser(newUser, newUser.role);
      toast.success(currentLang === 'ar' ? 'تم إنشاء المستخدم بنجاح' : 'Utilisateur créé avec succès');
      setShowCreateModal(false);
      resetNewUserForm();
      loadUsers();
    } catch (err) {
      setCreateError(err.response?.data?.message || err.response?.data?.error || 
        (currentLang === 'ar' ? 'فشل إنشاء المستخدم' : 'Échec de la création'));
    } finally {
      setCreating(false);
    }
  };

  const resetNewUserForm = () => {
    setNewUser({
      email: '', motDePasse: '', telephone: '', cin: '',
      nomFr: '', prenomFr: '', nomAr: '', prenomAr: '',
      genre: 'HOMME', dateNaissance: '', lieuNaissanceFr: '', lieuNaissanceAr: '',
      situationFamiliale: 'CELIBATAIRE', professionFr: '', professionAr: '',
      adresseFr: '', adresseAr: '', estMajeur: true, role: 'JUSTICIABLE'
    });
  };

  // ============================================================
  // ACTIONS
  // ============================================================
  const handleActivateUser = async (userId) => {
    try {
      await adminAPI.activateUser(userId);
      toast.success(currentLang === 'ar' ? 'تم تنشيط المستخدم' : 'Utilisateur activé');
      loadUsers();
    } catch (err) {
      toast.error(currentLang === 'ar' ? 'فشل التنشيط' : 'Échec activation');
    }
  };

  const handleDeactivateUser = async (userId) => {
    try {
      await adminAPI.deactivateUser(userId);
      toast.success(currentLang === 'ar' ? 'تم تعطيل المستخدم' : 'Utilisateur désactivé');
      loadUsers();
    } catch (err) {
      toast.error(currentLang === 'ar' ? 'فشل التعطيل' : 'Échec désactivation');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    const msg = currentLang === 'ar' 
      ? `هل أنت متأكد من حذف "${userName}" ؟`
      : `Confirmer la suppression de "${userName}" ?`;
    if (!window.confirm(msg)) return;
    try {
      await adminAPI.deleteUser(userId);
      toast.success(currentLang === 'ar' ? 'تم الحذف بنجاح' : 'Supprimé avec succès');
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || (currentLang === 'ar' ? 'فشل الحذف' : 'Échec suppression'));
    }
  };

  const openUserDetail = (u) => {
    setSelectedUser(u);
    setShowDetailModal(true);
  };

  const handleChangeRole = async (userId, newRole) => {
    try {
      setChangingRole(true);
      await adminAPI.changeUserRole(userId, newRole);
      toast.success(currentLang === 'ar' ? 'تم تغيير الدور بنجاح' : 'Rôle modifié avec succès');
      setSelectedUser(prev => ({ ...prev, role: newRole }));
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || (currentLang === 'ar' ? 'فشل تغيير الدور' : 'Échec modification rôle'));
    } finally {
      setChangingRole(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success(currentLang === 'ar' ? 'تم تسجيل الخروج بنجاح' : 'Déconnexion réussie');
    navigate('/login');
  };

  // ============================================================
  // TRADUCTIONS
  // ============================================================
  const getRoleLabel = (role) => {
    const labels = {
      'ADMIN': { fr: 'Administrateur', ar: 'مدير' },
      'GREFFIER': { fr: 'Greffier', ar: 'كاتب الضبط' },
      'AVOCAT': { fr: 'Avocat', ar: 'محام' },
      'JUSTICIABLE': { fr: 'Justiciable', ar: 'متقاضي' },
    };
    return labels[role]?.[currentLang] || role;
  };

  const getRoleBadge = (role) => ({
    ADMIN: 'bg-red-100 text-red-700',
    GREFFIER: 'bg-blue-100 text-blue-700',
    AVOCAT: 'bg-green-100 text-green-700',
    JUSTICIABLE: 'bg-gray-100 text-gray-700'
  })[role] || 'bg-gray-100 text-gray-700';

  const getRoleDescription = (role) => {
    const desc = {
      'ADMIN': { fr: 'Contrôle total du système', ar: 'تحكم كامل في النظام' },
      'GREFFIER': { fr: 'Gestion des dossiers et audiences', ar: 'إدارة الملفات والجلسات' },
      'AVOCAT': { fr: 'Dépôt et suivi des recours', ar: 'إيداع وتتبع الطعون' },
      'JUSTICIABLE': { fr: 'Dépôt de recours personnels', ar: 'إيداع الطعون الشخصية' },
    };
    return desc[role]?.[currentLang] || '';
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
    } catch { return dateStr; }
  };

  const getUserFullName = (u) => {
    if (currentLang === 'ar') {
      return `${u.prenomAr || u.prenom_ar || u.prenomFr || u.prenom_fr || ''} ${u.nomAr || u.nom_ar || u.nomFr || u.nom_fr || ''}`;
    }
    return `${u.prenomFr || u.prenom_fr || ''} ${u.nomFr || u.nom_fr || ''}`;
  };

  // ============================================================
  // FILTRAGE
  // ============================================================
  const filteredUsers = users.filter(u => {
    const fullName = getUserFullName(u).toLowerCase();
    const email = (u.email || '').toLowerCase();
    const cin = (u.cin || '').toLowerCase();
    const term = searchTerm.toLowerCase();
    const matchesSearch = !term || fullName.includes(term) || email.includes(term) || cin.includes(term);
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || 
      (statusFilter === 'ACTIVE' && u.actif) || (statusFilter === 'INACTIVE' && !u.actif);
    return matchesSearch && matchesRole && matchesStatus;
  });

  const activeUsers = users.filter(u => u.actif).length;
  const inactiveUsers = users.filter(u => !u.actif).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">{currentLang === 'ar' ? 'جار تحميل المستخدمين...' : 'Chargement...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src={new URL('../../IMAGES/شعارالمملكة المغربية.png', import.meta.url).href}
                alt="Armoiries du Royaume du Maroc" 
                className="h-14 w-auto"
              />
              <div>
                <h1 className="text-lg font-bold text-primary leading-tight">
                  {currentLang === 'ar' ? 'منصة الطلبات الإلكترونية للنيابة العامة' : 'Plateforme des Requisitions'}
                </h1>
                <p className="text-sm text-gray-500 leading-tight">
                  {currentLang === 'ar' ? 'لوحة الإدارة' : 'Administration'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <button onClick={loadUsers} className="p-2 hover:bg-gray-100 rounded-lg" title={currentLang === 'ar' ? 'تحديث' : 'Actualiser'}>
                <RefreshCw className="w-5 h-5 text-gray-500" />
              </button>
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className={isRTL ? 'text-right' : 'text-left'}>
                  <p className="text-sm font-medium text-gray-800">
                    {currentLang === 'ar' 
                      ? `${user?.prenomAr || user?.prenomFr} ${user?.nomAr || user?.nomFr}`
                      : `${user?.prenomFr} ${user?.nomFr}`
                    }
                  </p>
                  <p className="text-xs text-gray-500">
                    {currentLang === 'ar' ? 'مدير النظام' : 'Administrateur'}
                  </p>
                </div>
                <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* SIDEBAR */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
          <nav className="space-y-1">
            <Link to="/admin" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><LayoutDashboard className="w-5 h-5" /><span>{currentLang === 'ar' ? 'لوحة القيادة' : 'Tableau de bord'}</span></Link>
            <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-700 rounded-lg"><Users className="w-5 h-5" /><span className="font-medium">{currentLang === 'ar' ? 'المستخدمون' : 'Utilisateurs'}</span></Link>
            <Link to="/admin/types-recours" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><FileSearch className="w-5 h-5" /><span>{currentLang === 'ar' ? 'أنواع الطعون' : 'Types de recours'}</span></Link>
            <Link to="/admin/audit-logs" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><Database className="w-5 h-5" /><span>{currentLang === 'ar' ? 'سجل التدقيق' : 'Audit logs'}</span></Link>
            <Link to="/admin/statistics" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><TrendingUp className="w-5 h-5" /><span>{currentLang === 'ar' ? 'الإحصائيات' : 'Statistiques'}</span></Link>
            <Link to="/admin/configuration" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg"><Settings className="w-5 h-5" /><span>{currentLang === 'ar' ? 'الإعدادات' : 'Configuration'}</span></Link>
            <Link to="/admin/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border-t border-gray-100 mt-2 pt-3">
              <User className="w-5 h-5" />
              <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
            </Link>
          </nav>
          <div className="mt-6 p-4 bg-gray-50 rounded-xl border">
            <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">{currentLang === 'ar' ? 'ملخص' : 'Résumé'}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-600">{currentLang === 'ar' ? 'نشط' : 'Actifs'}</span><span className="font-semibold text-green-600">{activeUsers}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">{currentLang === 'ar' ? 'غير نشط' : 'Inactifs'}</span><span className="font-semibold text-red-600">{inactiveUsers}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">{currentLang === 'ar' ? 'المجموع' : 'Total'}</span><span className="font-semibold text-gray-900">{users.length}</span></div>
            </div>
          </div>
        </aside>

        {/* CONTENU */}
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{currentLang === 'ar' ? 'إدارة المستخدمين' : 'Gestion des utilisateurs'}</h1>
                <p className="text-gray-600 mt-1">{users.length} {currentLang === 'ar' ? 'مستخدم' : 'utilisateurs'}</p>
              </div>
              <button onClick={() => { resetNewUserForm(); setShowCreateModal(true); }}
                className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-dark shadow-sm">
                <UserPlus className="w-4 h-4" />
                <span>{currentLang === 'ar' ? 'إضافة مستخدم' : 'Nouvel utilisateur'}</span>
              </button>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                <AlertCircle className="w-8 h-8 text-red-500" />
                <div><p className="font-medium text-red-800">{currentLang === 'ar' ? 'خطأ' : 'Erreur'}</p><p className="text-sm text-red-600">{error}</p></div>
              </div>
            )}

            {/* Filtres */}
            <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                  <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                    placeholder={currentLang === 'ar' ? 'بحث...' : 'Rechercher...'}
                    className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border rounded-lg`} />
                </div>
                <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg text-sm bg-white">
                  <option value="ALL">{currentLang === 'ar' ? 'جميع الأدوار' : 'Tous les rôles'}</option>
                  {['ADMIN','GREFFIER','AVOCAT','JUSTICIABLE'].map(r => <option key={r} value={r}>{getRoleLabel(r)}</option>)}
                </select>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-2.5 border rounded-lg text-sm bg-white">
                  <option value="ALL">{currentLang === 'ar' ? 'الكل' : 'Tous'}</option>
                  <option value="ACTIVE">{currentLang === 'ar' ? 'نشط' : 'Actifs'}</option>
                  <option value="INACTIVE">{currentLang === 'ar' ? 'غير نشط' : 'Inactifs'}</option>
                </select>
              </div>
            </div>

            {/* Tableau */}
            <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{currentLang === 'ar' ? 'المستخدم' : 'Utilisateur'}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CIN</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{currentLang === 'ar' ? 'الدور' : 'Rôle'}</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">{currentLang === 'ar' ? 'الحالة' : 'Statut'}</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">{currentLang === 'ar' ? 'إجراءات' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredUsers.length > 0 ? filteredUsers.map(u => (
                      <tr key={u.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-semibold text-primary">{(u.prenomFr || u.prenom_fr || '?')[0]}{(u.nomFr || u.nom_fr || '?')[0]}</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 text-sm">{getUserFullName(u)}</p>
                              <p className="text-xs text-gray-500">{u.telephone || '—'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4"><div className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-gray-400" /><span className="text-sm text-gray-600">{u.email}</span></div></td>
                        <td className="px-6 py-4"><span className="text-sm text-gray-600 font-mono">{u.cin || '—'}</span></td>
                        <td className="px-6 py-4">
                          <div>
                            <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getRoleBadge(u.role)}`}>{getRoleLabel(u.role)}</span>
                            <p className="text-xs text-gray-400 mt-1">{getRoleDescription(u.role)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {u.actif ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded-full"><CheckCircle className="w-3 h-3" />{currentLang === 'ar' ? 'نشط' : 'Actif'}</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700 bg-red-50 px-2 py-1 rounded-full"><XCircle className="w-3 h-3" />{currentLang === 'ar' ? 'معطل' : 'Inactif'}</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={() => openUserDetail(u)} className="text-xs font-medium text-blue-600 hover:text-blue-800 hover:underline">
                              {currentLang === 'ar' ? 'تفاصيل' : 'Détails'}
                            </button>
                            {u.actif ? (
                              <button onClick={() => handleDeactivateUser(u.id)} className="text-xs font-medium text-orange-600 hover:text-orange-800 hover:underline">{currentLang === 'ar' ? 'تعطيل' : 'Désactiver'}</button>
                            ) : (
                              <button onClick={() => handleActivateUser(u.id)} className="text-xs font-medium text-teal-600 hover:text-teal-800 hover:underline">{currentLang === 'ar' ? 'تنشيط' : 'Activer'}</button>
                            )}
                            <button onClick={() => handleDeleteUser(u.id, getUserFullName(u))} className="text-xs font-medium text-red-600 hover:text-red-800 hover:underline">{currentLang === 'ar' ? 'حذف' : 'Supprimer'}</button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500"><Users className="w-12 h-12 text-gray-300 mx-auto mb-3" /><p>{currentLang === 'ar' ? 'لا يوجد مستخدمون' : 'Aucun utilisateur'}</p></td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* MODAL CRÉATION UTILISATEUR */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-semibold">{currentLang === 'ar' ? 'إضافة مستخدم جديد' : 'Nouvel utilisateur'}</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 hover:bg-gray-100 rounded"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-6 space-y-4">
              {createError && <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm"><AlertCircle className="w-4 h-4" /><span>{createError}</span></div>}

              {/* Rôle */}
              <div>
                <label className="block text-sm font-medium mb-2">{currentLang === 'ar' ? 'الدور' : 'Rôle'} <span className="text-red-500">*</span></label>
                <div className="grid grid-cols-4 gap-2">
                  {['JUSTICIABLE','AVOCAT','GREFFIER','ADMIN'].map(role => (
                    <button key={role} type="button" onClick={() => setNewUser({...newUser, role})}
                      className={`p-2 rounded-lg text-xs font-medium border transition-all ${newUser.role === role ? 'bg-primary text-white border-primary' : 'bg-white text-gray-600 border-gray-300 hover:border-primary'}`}>
                      {getRoleLabel(role)}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-1">{getRoleDescription(newUser.role)}</p>
              </div>

              {/* Identité */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الاسم العائلي (FR)' : 'Nom (FR)'} <span className="text-red-500">*</span></label>
                  <input type="text" value={newUser.nomFr} onChange={e => setNewUser({...newUser, nomFr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الاسم الشخصي (FR)' : 'Prénom (FR)'} <span className="text-red-500">*</span></label>
                  <input type="text" value={newUser.prenomFr} onChange={e => setNewUser({...newUser, prenomFr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الاسم العائلي (AR)' : 'Nom (AR)'} <span className="text-red-500">*</span></label>
                  <input type="text" value={newUser.nomAr} onChange={e => setNewUser({...newUser, nomAr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الاسم الشخصي (AR)' : 'Prénom (AR)'} <span className="text-red-500">*</span></label>
                  <input type="text" value={newUser.prenomAr} onChange={e => setNewUser({...newUser, prenomAr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" />
                </div>
              </div>

              {/* Contact */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Email <span className="text-red-500">*</span></label>
                  <input type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'كلمة المرور' : 'Mot de passe'} <span className="text-red-500">*</span></label>
                  <input type="password" value={newUser.motDePasse} onChange={e => setNewUser({...newUser, motDePasse: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الهاتف' : 'Téléphone'}</label>
                  <input type="text" value={newUser.telephone} onChange={e => setNewUser({...newUser, telephone: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">CIN</label>
                  <input type="text" value={newUser.cin} onChange={e => setNewUser({...newUser, cin: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
              </div>

              {/* Genre et date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الجنس' : 'Genre'}</label>
                  <select value={newUser.genre} onChange={e => setNewUser({...newUser, genre: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg">
                    <option value="HOMME">{currentLang === 'ar' ? 'ذكر' : 'Homme'}</option>
                    <option value="FEMME">{currentLang === 'ar' ? 'أنثى' : 'Femme'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'تاريخ الميلاد' : 'Date de naissance'}</label>
                  <input type="date" value={newUser.dateNaissance} onChange={e => setNewUser({...newUser, dateNaissance: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
              </div>

              {/* Lieu de naissance */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'مكان الميلاد (FR)' : 'Lieu naissance (FR)'}</label>
                  <input type="text" value={newUser.lieuNaissanceFr} onChange={e => setNewUser({...newUser, lieuNaissanceFr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'مكان الميلاد (AR)' : 'Lieu naissance (AR)'}</label>
                  <input type="text" value={newUser.lieuNaissanceAr} onChange={e => setNewUser({...newUser, lieuNaissanceAr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" />
                </div>
              </div>
            </div>

            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">
                {currentLang === 'ar' ? 'إلغاء' : 'Annuler'}
              </button>
              <button onClick={handleCreateUser} disabled={creating}
                className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg disabled:opacity-50 hover:bg-primary-dark">
                {creating ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Save className="w-4 h-4" />}
                {currentLang === 'ar' ? 'إنشاء المستخدم' : 'Créer l\'utilisateur'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DÉTAIL UTILISATEUR */}
      {showDetailModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
              <h3 className="text-lg font-semibold">
                {currentLang === 'ar' ? 'تفاصيل المستخدم' : 'Détails de l\'utilisateur'}
              </h3>
              <button onClick={() => { setShowDetailModal(false); setSelectedUser(null); }} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Avatar + Nom + Rôle */}
              <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-2xl font-bold text-primary">
                    {(selectedUser.prenomFr || selectedUser.prenom_fr || '?')[0]}{(selectedUser.nomFr || selectedUser.nom_fr || '?')[0]}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-gray-900 truncate">{getUserFullName(selectedUser)}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getRoleBadge(selectedUser.role)}`}>
                      {getRoleLabel(selectedUser.role)}
                    </span>
                    {selectedUser.actif ? (
                      <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" />{currentLang === 'ar' ? 'نشط' : 'Actif'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2 py-1 rounded-full">
                        <XCircle className="w-3 h-3" />{currentLang === 'ar' ? 'معطل' : 'Inactif'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Informations principales */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">{currentLang === 'ar' ? 'معلومات الاتصال' : 'Coordonnées'}</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-700 truncate">{selectedUser.email || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-700">{selectedUser.telephone || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-gray-700 font-mono">{selectedUser.cin || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">{currentLang === 'ar' ? 'معلومات شخصية' : 'Informations personnelles'}</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">{currentLang === 'ar' ? 'الجنس' : 'Genre'}</span>
                      <span className="text-gray-700">{selectedUser.genre === 'HOMME' ? (currentLang === 'ar' ? 'ذكر' : 'Homme') : (currentLang === 'ar' ? 'أنثى' : 'Femme')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{currentLang === 'ar' ? 'تاريخ الميلاد' : 'Naissance'}</span>
                      <span className="text-gray-700">{formatDate(selectedUser.dateNaissance || selectedUser.date_naissance)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{currentLang === 'ar' ? 'الحالة العائلية' : 'Situation'}</span>
                      <span className="text-gray-700">
                        {selectedUser.situationFamiliale === 'CELIBATAIRE' ? (currentLang === 'ar' ? 'عازب' : 'Célibataire') :
                         selectedUser.situationFamiliale === 'MARIE' ? (currentLang === 'ar' ? 'متزوج' : 'Marié(e)') :
                         selectedUser.situationFamiliale === 'DIVORCE' ? (currentLang === 'ar' ? 'مطلق' : 'Divorcé(e)') :
                         selectedUser.situationFamiliale === 'VEUF' ? (currentLang === 'ar' ? 'أرمل' : 'Veuf(ve)') : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">{currentLang === 'ar' ? 'بالغ' : 'Majeur'}</span>
                      <span className="text-gray-700">{selectedUser.estMajeur ? (currentLang === 'ar' ? 'نعم' : 'Oui') : (currentLang === 'ar' ? 'لا' : 'Non')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lieu de naissance */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">{currentLang === 'ar' ? 'مكان الميلاد' : 'Lieu de naissance'}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 block mb-1">{currentLang === 'ar' ? 'بالفرنسية' : 'Français'}</span>
                    <span className="text-gray-700">{selectedUser.lieuNaissanceFr || selectedUser.lieu_naissance_fr || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">{currentLang === 'ar' ? 'بالعربية' : 'Arabe'}</span>
                    <span className="text-gray-700 text-right block" dir="rtl">{selectedUser.lieuNaissanceAr || selectedUser.lieu_naissance_ar || '—'}</span>
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-xs font-semibold text-gray-500 uppercase mb-3">{currentLang === 'ar' ? 'التواريخ' : 'Dates'}</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500 block mb-1">{currentLang === 'ar' ? 'تاريخ التسجيل' : 'Inscription'}</span>
                    <span className="text-gray-700 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {formatDate(selectedUser.dateInscription || selectedUser.date_inscription)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500 block mb-1">{currentLang === 'ar' ? 'آخر اتصال' : 'Dernière connexion'}</span>
                    <span className="text-gray-700 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {formatDate(selectedUser.dateDerniereConnexion || selectedUser.date_derniere_connexion)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions rapides */}
              <div className="border-t pt-4 space-y-3">
                <h3 className="text-xs font-semibold text-gray-500 uppercase">{currentLang === 'ar' ? 'إجراءات سريعة' : 'Actions rapides'}</h3>

                {/* Changer le rôle */}
                <div>
                  <label className="block text-sm font-medium mb-2">{currentLang === 'ar' ? 'تغيير الدور' : 'Changer le rôle'}</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedUser.role}
                      onChange={(e) => handleChangeRole(selectedUser.id, e.target.value)}
                      disabled={changingRole}
                      className="px-4 py-2 border rounded-lg text-sm bg-white flex-1"
                    >
                      {['JUSTICIABLE','AVOCAT','GREFFIER','ADMIN'].map(r => (
                        <option key={r} value={r}>{getRoleLabel(r)} — {getRoleDescription(r)}</option>
                      ))}
                    </select>
                    {changingRole && <span className="w-5 h-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></span>}
                  </div>
                </div>

                {/* Activer/Désactiver */}
                <div className="flex gap-2">
                  {selectedUser.actif ? (
                    <button
                      onClick={() => { handleDeactivateUser(selectedUser.id); setSelectedUser(prev => ({ ...prev, actif: false })); }}
                      className="flex-1 px-4 py-2 bg-orange-50 text-orange-700 border border-orange-200 rounded-lg text-sm font-medium hover:bg-orange-100 transition-colors"
                    >
                      <UserX className="w-4 h-4 inline mr-1" />
                      {currentLang === 'ar' ? 'تعطيل الحساب' : 'Désactiver le compte'}
                    </button>
                  ) : (
                    <button
                      onClick={() => { handleActivateUser(selectedUser.id); setSelectedUser(prev => ({ ...prev, actif: true })); }}
                      className="flex-1 px-4 py-2 bg-teal-50 text-teal-700 border border-teal-200 rounded-lg text-sm font-medium hover:bg-teal-100 transition-colors"
                    >
                      <UserCheck className="w-4 h-4 inline mr-1" />
                      {currentLang === 'ar' ? 'تنشيط الحساب' : 'Activer le compte'}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      handleDeleteUser(selectedUser.id, getUserFullName(selectedUser));
                      setShowDetailModal(false);
                      setSelectedUser(null);
                    }}
                    className="flex-1 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4 inline mr-1" />
                    {currentLang === 'ar' ? 'حذف الحساب' : 'Supprimer le compte'}
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 border-t flex justify-end">
              <button onClick={() => { setShowDetailModal(false); setSelectedUser(null); }} className="px-6 py-2 border rounded-lg text-gray-700 hover:bg-gray-50">
                {currentLang === 'ar' ? 'إغلاق' : 'Fermer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;