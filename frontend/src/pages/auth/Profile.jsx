import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Button from '../../components/common/Button';
import Toast from '../../components/common/Toast';
import { ArrowLeft, User, Mail, Lock, Shield, Calendar, Save, Key, X } from 'lucide-react';
import authService from '../../services/authService';
import { useAuth } from '../../hooks/useAuth';

// --- COMPONENTES AUXILIARES (Definidos FUERA del componente principal para evitar el bug de foco) ---

const DarkInput = ({ icon: Icon, ...props }) => (
  <div className="relative group">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Icon className="w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
    </div>
    <input
      className="w-full pl-10 pr-4 py-2.5 bg-black/20 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white placeholder-slate-500 transition-all outline-none"
      {...props}
    />
  </div>
);

const GlassCard = ({ children, className = "" }) => (
  <div className={`bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-xl p-8 shadow-xl ${className}`}>
    {children}
  </div>
);

// --- COMPONENTE PRINCIPAL ---

const Profile = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  
  const [profileData, setProfileData] = useState({
    name: '',
    email: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || ''
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
  
    try {
      const response = await authService.updateProfile(profileData.name, profileData.email);
      
      if (response.success) {
        updateUser({ ...user, name: profileData.name, email: profileData.email });
        
        setToast({
          isOpen: true,
          message: '✅ Perfil actualizado exitosamente',
          type: 'success'
        });
  
        setTimeout(() => {
          if (user?.role === 'PROFESSOR') {
            navigate('/professor/dashboard');
          } else {
            navigate('/student/dashboard');
          }
        }, 1500);
      }
    } catch (error) {
      console.error('Error actualizando perfil:', error);
      setToast({
        isOpen: true,
        message: '❌ ' + (error.response?.data?.message || 'Error al actualizar perfil'),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    const newErrors = {};
    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'La contraseña actual es obligatoria';
    }
    if (!passwordData.newPassword) {
      newErrors.newPassword = 'La nueva contraseña es obligatoria';
    } else if (passwordData.newPassword.length < 6) {
      newErrors.newPassword = 'La contraseña debe tener al menos 6 caracteres';
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await authService.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      
      if (response.success) {
        setShowPasswordModal(false);
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setToast({
          isOpen: true,
          message: '✅ Contraseña actualizada exitosamente',
          type: 'success'
        });
      }
    } catch (error) {
      console.error('Error cambiando contraseña:', error);
      setToast({
        isOpen: true,
        message: '❌ ' + (error.response?.data?.message || 'Error al cambiar contraseña'),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-4 pb-4 border-b border-white/10">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors group"
          >
            <ArrowLeft className="w-6 h-6 text-slate-400 group-hover:text-white" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Mi Perfil</h1>
            <p className="text-cyan-200/70 mt-1">Credenciales y configuración de cuenta</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna Izquierda: Avatar y Datos Principales */}
          <div className="lg:col-span-2 space-y-6">
            <GlassCard className="relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
              
              <div className="flex items-center space-x-4 mb-8">
                <div className="bg-cyan-500/10 p-3 rounded-lg border border-cyan-500/20">
                  <User className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Información Personal</h2>
                  <p className="text-sm text-slate-400">Datos visibles en el sistema</p>
                </div>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-6 relative z-10">
                {/* Avatar Section */}
                <div className="flex justify-center mb-8">
                  <div className="relative group cursor-pointer">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full blur opacity-50 group-hover:opacity-100 transition duration-500"></div>
                    <div className="relative w-32 h-32 bg-slate-900 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-2xl border-4 border-slate-800">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="absolute bottom-0 right-0 bg-emerald-500 w-8 h-8 rounded-full border-4 border-slate-900 flex items-center justify-center shadow-lg">
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {/* Nombre */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Nombre completo
                    </label>
                    <DarkInput 
                      icon={User}
                      type="text"
                      name="name"
                      value={profileData.name}
                      onChange={handleProfileChange}
                      placeholder="Tu nombre"
                      required
                    />
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-400">{errors.name}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Correo electrónico
                    </label>
                    <DarkInput 
                      icon={Mail}
                      type="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      placeholder="tu@email.com"
                      required
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                {/* Botón guardar */}
                <div className="pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border-none shadow-lg shadow-cyan-900/20 py-3"
                  >
                    <Save className="w-4 h-4" />
                    <span>{loading ? 'Guardando...' : 'Guardar Cambios'}</span>
                  </Button>
                </div>
              </form>
            </GlassCard>
          </div>

          {/* Columna Derecha: Detalles y Seguridad */}
          <div className="space-y-6">
            {/* Tarjeta de Rol */}
            <GlassCard>
              <h3 className="text-slate-400 text-sm font-medium mb-4 uppercase tracking-wider">Detalles de Cuenta</h3>
              <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                <div className="flex items-center space-x-3 mb-1">
                  <Shield className="w-4 h-4 text-violet-400" />
                  <span className="text-sm font-medium text-slate-300">Rol del Sistema</span>
                </div>
                <p className="text-white font-bold text-lg pl-7">
                  {user?.role === 'PROFESSOR' ? 'Profesor' : 'Estudiante'}
                </p>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/5 mt-4">
                <div className="flex items-center space-x-3 mb-1">
                  <Calendar className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-medium text-slate-300">Estado</span>
                </div>
                <div className="pl-7 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  <p className="text-white font-medium">Activo</p>
                </div>
              </div>
            </GlassCard>

            {/* Tarjeta de Seguridad */}
            <GlassCard className="bg-red-900/10 border-red-500/20">
              <div className="flex items-center space-x-3 mb-4">
                <div className="bg-red-500/10 p-2 rounded-lg">
                  <Lock className="w-5 h-5 text-red-400" />
                </div>
                <h2 className="text-lg font-bold text-white">Seguridad</h2>
              </div>
              <p className="text-sm text-slate-400 mb-6">
                Protege tu cuenta actualizando tu contraseña periódicamente.
              </p>
              <Button
                onClick={() => setShowPasswordModal(true)}
                className="w-full flex items-center justify-center space-x-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 hover:text-white transition-all"
              >
                <Key className="w-4 h-4" />
                <span>Cambiar Contraseña</span>
              </Button>
            </GlassCard>
          </div>
        </div>

        {/* Modal cambiar contraseña - DARK MODE */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-white/10 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
              {/* Header del Modal */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="bg-red-500/20 p-2 rounded-lg border border-red-500/30">
                      <Lock className="w-6 h-6 text-red-400" />
                    </div>
                    <h2 className="text-xl font-bold text-white">Seguridad</h2>
                  </div>
                  <button
                    onClick={() => {
                      setShowPasswordModal(false);
                      setErrors({});
                    }}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              <form onSubmit={handleChangePassword} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Contraseña actual</label>
                  <DarkInput
                    icon={Lock}
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    required
                  />
                  {errors.currentPassword && <p className="mt-1 text-sm text-red-400">{errors.currentPassword}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Nueva contraseña</label>
                  <DarkInput
                    icon={Key}
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    required
                  />
                  {errors.newPassword && <p className="mt-1 text-sm text-red-400">{errors.newPassword}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Confirmar nueva contraseña</label>
                  <DarkInput
                    icon={Key}
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="••••••••"
                    required
                  />
                  {errors.confirmPassword && <p className="mt-1 text-sm text-red-400">{errors.confirmPassword}</p>}
                </div>

                <div className="bg-yellow-900/20 border border-yellow-500/20 rounded-lg p-3">
                  <p className="text-xs text-yellow-500 flex items-center gap-2">
                    <span>💡</span> Mínimo 6 caracteres requeridos
                  </p>
                </div>

                <div className="flex space-x-3 pt-2">
                  <Button
                    type="button"
                    onClick={() => setShowPasswordModal(false)}
                    className="flex-1 bg-slate-800 text-slate-300 hover:bg-slate-700 border-none"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-red-600 hover:bg-red-500 text-white border-none shadow-lg shadow-red-900/30"
                  >
                    {loading ? 'Actualizando...' : 'Actualizar'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        <Toast
          isOpen={toast.isOpen}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ ...toast, isOpen: false })}
        />
      </div>
    </Layout>
  );
};

export default Profile;