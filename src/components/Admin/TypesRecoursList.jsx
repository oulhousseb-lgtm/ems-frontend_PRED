// ============================================================
// FICHIER : src/components/Admin/TypesRecoursList.jsx
// DESCRIPTION : Gestion des types de recours - Lié à la DB
// ============================================================
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import {
  Shield, Users, FileText, Settings, TrendingUp, Database, LogOut,
  LayoutDashboard, Search, Plus, Edit, Trash2, CheckCircle, XCircle,
  Tag, Save, X, AlertCircle, Hash, User
} from 'lucide-react';
import LanguageSwitcher from '../Common/LanguageSwitcher';
import { adminAPI } from '../../services/api';

const TypesRecoursList = () => {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const currentLang = i18n.language === 'ar' ? 'ar' : 'fr';
  const isRTL = currentLang === 'ar';

  const [types, setTypes] = useState([]);
  const [filteredTypes, setFilteredTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [formData, setFormData] = useState({
    code: '', categorie: '', libelleFr: '', libelleAr: '',
    descriptionFr: '', descriptionAr: '', actif: true
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadTypes(); }, []);
  useEffect(() => { filterTypes(); }, [types, searchTerm, categoryFilter]);

  // ============================================================
  // CHARGEMENT DES TYPES
  // ============================================================
  const loadTypes = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getTypesRecours();
      
      let data = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data?.content) {
        data = response.data.content;
      }
      
      const mapped = data.map(t => ({
        id: t.id,
        code: t.code,
        categorie: t.categorie,
        libelleFr: t.libelleFr || t.libelle_fr,
        libelleAr: t.libelleAr || t.libelle_ar,
        descriptionFr: t.descriptionFr || t.description_fr || '',
        descriptionAr: t.descriptionAr || t.description_ar || '',
        actif: t.actif !== false,
        dateCreation: t.dateCreation || t.date_creation,
      }));
      
      setTypes(mapped);
    } catch (error) {
      console.log('API indisponible - mode déconnecté');
    } finally {
      setLoading(false);
    }
  };

  const filterTypes = () => {
    let result = [...types];
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(t =>
        (t.code || '').toLowerCase().includes(term) ||
        (t.libelleFr || '').toLowerCase().includes(term) ||
        (t.libelleAr || '').includes(term)
      );
    }
    if (categoryFilter) {
      result = result.filter(t => t.categorie === categoryFilter);
    }
    setFilteredTypes(result);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const openAddModal = () => {
    setEditingType(null);
    setFormData({ code: '', categorie: '', libelleFr: '', libelleAr: '', descriptionFr: '', descriptionAr: '', actif: true });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (type) => {
    setEditingType(type);
    setFormData({
      code: type.code || '',
      categorie: type.categorie || '',
      libelleFr: type.libelleFr || '',
      libelleAr: type.libelleAr || '',
      descriptionFr: type.descriptionFr || '',
      descriptionAr: type.descriptionAr || '',
      actif: type.actif !== false
    });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingType(null);
    setError('');
  };

  // ============================================================
  // SAUVEGARDE (CRÉER / MODIFIER)
  // ============================================================
  const handleSave = async () => {
    // Validation
    if (!formData.code || !formData.libelleFr || !formData.libelleAr || !formData.categorie) {
      setError(currentLang === 'ar' ? 'جميع الحقول مطلوبة' : 'Tous les champs sont requis');
      return;
    }

    if (!editingType && types.find(t => t.code === formData.code)) {
      setError(currentLang === 'ar' ? 'هذا الرمز موجود مسبقاً' : 'Ce code existe déjà');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editingType) {
        await adminAPI.updateTypeRecours(editingType.id, formData);
      } else {
        await adminAPI.createTypeRecours(formData);
      }
      closeModal();
      await loadTypes();
    } catch (err) {
      console.error('Erreur sauvegarde:', err);
      const msg = err.response?.data?.error || err.response?.data?.message;
      setError(msg || (currentLang === 'ar' ? 'خطأ في الحفظ' : 'Erreur lors de la sauvegarde'));
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // ACTIVER / DÉSACTIVER
  // ============================================================
  const toggleActif = async (type) => {
    try {
      if (type.actif) {
        await adminAPI.deactivateTypeRecours(type.id);
      } else {
        await adminAPI.activateTypeRecours(type.id);
      }
      await loadTypes();
    } catch (err) {
      console.error('Erreur toggle:', err);
    }
  };

  // ============================================================
  // SUPPRIMER
  // ============================================================
  const handleDelete = async (id, code) => {
    const msg = currentLang === 'ar' 
      ? `حذف النوع "${code}" ؟`
      : `Supprimer le type "${code}" ?`;
    if (!window.confirm(msg)) return;
    
    try {
      await adminAPI.deleteTypeRecours(id);
      await loadTypes();
    } catch (err) {
      const errMsg = err.response?.data?.error || err.response?.data?.message;
      alert(errMsg || (currentLang === 'ar' ? 'تعذر الحذف' : 'Suppression impossible'));
    }
  };

  const categories = [...new Set(types.map(t => t.categorie).filter(Boolean))];

  // ============================================================
  // TRADUCTIONS
  // ============================================================
  const labels = {
    title: currentLang === 'ar' ? 'أنواع الطعون' : 'Types de recours',
    subtitle: currentLang === 'ar' ? 'إدارة رموز وأنواع الطعون' : 'Gérez les codes et types de recours',
    search: currentLang === 'ar' ? 'بحث برمز أو اسم...' : 'Rechercher par code ou libellé...',
    allCategories: currentLang === 'ar' ? 'كل الفئات' : 'Toutes les catégories',
    code: currentLang === 'ar' ? 'الرمز' : 'Code',
    categorie: currentLang === 'ar' ? 'الفئة' : 'Catégorie',
    libelleFr: currentLang === 'ar' ? 'المسمى (FR)' : 'Libellé (FR)',
    libelleAr: currentLang === 'ar' ? 'المسمى (AR)' : 'Libellé (AR)',
    statut: currentLang === 'ar' ? 'الحالة' : 'Statut',
    actions: currentLang === 'ar' ? 'إجراءات' : 'Actions',
    actif: currentLang === 'ar' ? 'نشط' : 'Actif',
    inactif: currentLang === 'ar' ? 'غير نشط' : 'Inactif',
    addNew: currentLang === 'ar' ? 'إضافة نوع جديد' : 'Nouveau type',
    edit: currentLang === 'ar' ? 'تعديل' : 'Modifier',
    delete: currentLang === 'ar' ? 'حذف' : 'Supprimer',
    save: currentLang === 'ar' ? 'حفظ' : 'Enregistrer',
    cancel: currentLang === 'ar' ? 'إلغاء' : 'Annuler',
    noTypes: currentLang === 'ar' ? 'لا توجد أنواع' : 'Aucun type',
    requiredFields: currentLang === 'ar' ? 'جميع الحقول مطلوبة' : 'Tous les champs sont requis',
    codeExists: currentLang === 'ar' ? 'هذا الرمز موجود مسبقاً' : 'Ce code existe déjà',
    saveError: currentLang === 'ar' ? 'خطأ في الحفظ' : 'Erreur lors de la sauvegarde',
    deleteConfirm: (code) => currentLang === 'ar' ? `حذف النوع "${code}" ؟` : `Supprimer le type "${code}" ?`,
    deleteError: currentLang === 'ar' ? 'تعذر الحذف' : 'Suppression impossible',
    adminRole: currentLang === 'ar' ? 'مدير النظام' : 'Administrateur',
    dashboard: 'Tableau de bord',
    users: 'Utilisateurs',
    typesRecours: 'Types de recours',
    auditLogs: 'Audit logs',
    statistics: 'Statistiques',
    configuration: 'Configuration',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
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
        <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
          <div className={isRTL ? 'text-right' : 'text-left'}>
            <p className="text-sm font-medium text-gray-800">
              {currentLang === 'ar' 
                ? `${user?.prenomAr || user?.prenomFr || ''} ${user?.nomAr || user?.nomFr || ''}`
                : `${user?.prenomFr || ''} ${user?.nomFr || ''}`
              }
            </p>
            <p className="text-xs text-gray-500">{labels.adminRole}</p>
          </div>
          <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600" title={t('logout')}>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  </div>
</header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)] p-4">
              <nav className="space-y-1">
                <Link to="/admin" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
                  <LayoutDashboard className="w-5 h-5" />
                  <span>{currentLang === 'ar' ? 'لوحة القيادة' : 'Tableau de bord'}</span>
                </Link>
                <Link to="/admin/users" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
                  <Users className="w-5 h-5" />
                  <span>{currentLang === 'ar' ? 'المستخدمون' : 'Utilisateurs'}</span>
                </Link>
                <Link to="/admin/types-recours" className="flex items-center gap-3 px-4 py-3 bg-red-50 text-red-700 rounded-lg font-medium">
                  <Tag className="w-5 h-5" />
                  <span>{currentLang === 'ar' ? 'أنواع الطعون' : 'Types de recours'}</span>
                </Link>
                <Link to="/admin/audit-logs" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
                  <Database className="w-5 h-5" />
                  <span>{currentLang === 'ar' ? 'سجل التدقيق' : 'Audit logs'}</span>
                </Link>
                <Link to="/admin/statistics" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg">
                  <TrendingUp className="w-5 h-5" />
                  <span>{currentLang === 'ar' ? 'الإحصائيات' : 'Statistiques'}</span>
                </Link>
                
                <Link to="/admin/profile" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border-t border-gray-100 mt-2 pt-3">
                  <User className="w-5 h-5" />
                  <span>{currentLang === 'ar' ? 'الملف الشخصي' : 'Mon profil'}</span>
                </Link>
              </nav>
            </aside>

        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{labels.title}</h1>
                <p className="text-gray-600">{filteredTypes.length} {currentLang === 'ar' ? 'نوع' : 'type(s)'}</p>
              </div>
              <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 shadow-md">
                <Plus className="w-4 h-4" />{labels.addNew}
              </button>
            </div>

            {/* Filtres */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400`} />
                  <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={labels.search}
                    className={`w-full ${isRTL ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500/20`} />
                </div>
                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm">
                  <option value="">{labels.allCategories}</option>
                  {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>

            {/* Tableau */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {loading ? (
                <div className="p-12 text-center">
                  <div className="w-10 h-10 border-4 border-red-300 border-t-red-600 rounded-full animate-spin mx-auto"></div>
                </div>
              ) : filteredTypes.length === 0 ? (
                <div className="p-12 text-center">
                  <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">{labels.noTypes}</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{labels.code}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{labels.categorie}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{labels.libelleFr}</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{labels.libelleAr}</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">{labels.statut}</th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">{labels.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredTypes.map(t => (
                      <tr key={t.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-mono font-bold text-gray-900">{t.code}</td>
                        <td className="px-6 py-4"><span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs">{t.categorie}</span></td>
                        <td className="px-6 py-4 text-sm text-gray-600">{t.libelleFr}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 text-right" dir="rtl">{t.libelleAr}</td>
                        <td className="px-6 py-4 text-center">
                          <button onClick={() => toggleActif(t)}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${t.actif ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {t.actif ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                            {t.actif ? labels.actif : labels.inactif}
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button onClick={() => openEditModal(t)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg" title={labels.edit}>
                              <Edit className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(t.id, t.code)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg" title={labels.delete}>
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                {editingType ? `${labels.edit} : ${editingType.code}` : labels.addNew}
              </h3>
              <button onClick={closeModal} className="p-1 hover:bg-gray-100 rounded"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm"><AlertCircle className="w-4 h-4" /><span>{error}</span></div>}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{labels.code} <span className="text-red-500">*</span></label>
                  <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg font-mono" disabled={!!editingType} placeholder="Ex: 2601" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{labels.categorie} <span className="text-red-500">*</span></label>
                  <select value={formData.categorie} onChange={(e) => setFormData({...formData, categorie: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg">
                    <option value="">{currentLang === 'ar' ? 'اختر...' : 'Choisir...'}</option>
                    <option value="JUNHA_MUSTANIFA">JUNHA_MUSTANIFA</option>
                    <option value="JINAYAT">JINAYAT</option>
                    <option value="TAHQI">TAHQI</option>
                    <option value="CIVIL">CIVIL</option>
                    <option value="COMMERCIAL">COMMERCIAL</option>
                  </select>
                </div>
              </div>

              <div><label className="block text-sm font-medium mb-1">{labels.libelleFr} <span className="text-red-500">*</span></label><input type="text" value={formData.libelleFr} onChange={(e) => setFormData({...formData, libelleFr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-1">{labels.libelleAr} <span className="text-red-500">*</span></label><input type="text" value={formData.libelleAr} onChange={(e) => setFormData({...formData, libelleAr: e.target.value})} className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" /></div>
              <div><label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الوصف (FR)' : 'Description (FR)'}</label><textarea value={formData.descriptionFr} onChange={(e) => setFormData({...formData, descriptionFr: e.target.value})} rows="2" className="w-full px-4 py-2.5 border rounded-lg" /></div>
              <div><label className="block text-sm font-medium mb-1">{currentLang === 'ar' ? 'الوصف (AR)' : 'Description (AR)'}</label><textarea value={formData.descriptionAr} onChange={(e) => setFormData({...formData, descriptionAr: e.target.value})} rows="2" className="w-full px-4 py-2.5 border rounded-lg text-right" dir="rtl" /></div>
              
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={formData.actif} onChange={(e) => setFormData({...formData, actif: e.target.checked})} className="w-4 h-4 text-red-600 rounded" />
                <span className="text-sm">{labels.actif}</span>
              </label>
            </div>
            <div className="p-6 border-t flex justify-end gap-3">
              <button onClick={closeModal} className="px-4 py-2 border rounded-lg">{labels.cancel}</button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2 bg-red-600 text-white rounded-lg disabled:opacity-50">
                {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <Save className="w-4 h-4" />}
                {labels.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TypesRecoursList;