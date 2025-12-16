import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Button from '../../components/common/Button';
import Toast from '../../components/common/Toast';
import { ArrowLeft, BookOpen, Copy, CheckCircle, X, Calendar, Type, Info } from 'lucide-react';
import courseService from '../../services/courseService';

// --- COMPONENTES DE ESTILO (Movidos afuera para evitar el bug de foco) ---

const GlassCard = ({ children, className = "" }) => (
  <div className={`bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-xl p-8 shadow-xl ${className}`}>
    {children}
  </div>
);

const DarkInput = ({ label, icon: Icon, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
    <div className="relative group">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Icon className="w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
      </div>
      <input
        className="w-full pl-10 pr-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white placeholder-slate-600 transition-all outline-none"
        {...props}
      />
    </div>
  </div>
);

// --- COMPONENTE PRINCIPAL ---

const CreateCourse = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdCourse, setCreatedCourse] = useState(null);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    academicTerm: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const copyAccessCode = () => {
    if (createdCourse?.accessCode) {
      navigator.clipboard.writeText(createdCourse.accessCode);
      setToast({
        isOpen: true,
        message: '✅ Código copiado al portapapeles',
        type: 'success'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await courseService.createCourse(formData);
      
      if (response.success) {
        setCreatedCourse(response.data.course);
        setShowSuccessModal(true);
        setToast({
          isOpen: true,
          message: '✅ Curso inicializado correctamente',
          type: 'success'
        });
      } else {
        setToast({
          isOpen: true,
          message: '❌ ' + (response.message || 'Error al crear el curso'),
          type: 'error'
        });
      }
    } catch (err) {
      setToast({
        isOpen: true,
        message: '❌ ' + (err.response?.data?.message || 'Error al crear el curso'),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    navigate('/professor/dashboard');
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4 pb-4 border-b border-white/10">
          <button
            onClick={() => navigate('/professor/dashboard')}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors group"
          >
            <ArrowLeft className="w-6 h-6 text-slate-400 group-hover:text-white" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Crear Nuevo Curso</h1>
            <p className="text-cyan-200/70 mt-1">Configura los parámetros del nuevo entorno de aprendizaje</p>
          </div>
        </div>

        {/* Formulario */}
        <GlassCard className="relative overflow-hidden">
          {/* Efecto de fondo brillante */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500"></div>
          
          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            {/* Icono Principal */}
            <div className="flex justify-center mb-8">
              <div className="relative">
                <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-xl"></div>
                <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-2xl border border-white/10 shadow-2xl relative">
                  <BookOpen className="w-12 h-12 text-cyan-400" />
                </div>
              </div>
            </div>

            {/* Nombre del curso */}
            <DarkInput
              label="Nombre del Curso"
              icon={Type}
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ej: Robótica Avanzada I"
              required
            />

            {/* Descripción */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Descripción del Contenido
              </label>
              <div className="relative group">
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Describe los objetivos y temas del curso..."
                  className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white placeholder-slate-600 transition-all outline-none resize-none"
                />
              </div>
            </div>

            {/* Periodo académico */}
            <DarkInput
              label="Periodo Académico"
              icon={Calendar}
              name="academicTerm"
              value={formData.academicTerm}
              onChange={handleChange}
              placeholder="Ej: 2025-1"
              required
            />

            {/* Info Box Style Terminal */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4 flex items-start space-x-3">
              <Info className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-200/80">
                <strong className="text-blue-400 block mb-1">Sistema de Acceso Seguro</strong>
                Al crear el curso, el sistema generará automáticamente un <span className="text-white font-mono bg-white/10 px-1 rounded">ACCESS_CODE</span> único. Deberás compartir este código con tus estudiantes para autorizar su inscripción.
              </div>
            </div>

            {/* Botones */}
            <div className="flex space-x-4 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/professor/dashboard')}
                className="flex-1 bg-transparent border border-slate-600 text-slate-300 hover:bg-white/5 hover:text-white hover:border-white/50"
                disabled={loading}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border-none text-white shadow-lg shadow-cyan-900/20"
              >
                {loading ? 'Procesando...' : 'Inicializar Curso'}
              </Button>
            </div>
          </form>
        </GlassCard>

        {/* Modal de éxito - Estilo HUD */}
        {showSuccessModal && createdCourse && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.2)] max-w-md w-full overflow-hidden relative animate-scale-in">
              
              {/* Header con gradiente */}
              <div className="bg-gradient-to-r from-emerald-600 to-cyan-600 p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center space-x-3">
                    <div className="bg-black/20 p-2 rounded-full backdrop-blur-sm border border-white/20">
                      <CheckCircle className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">Curso Creado</h2>
                      <p className="text-cyan-100 text-xs uppercase tracking-wider">Operación Exitosa</p>
                    </div>
                  </div>
                  <button
                    onClick={handleCloseModal}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Contenido */}
              <div className="p-6 space-y-6">
                {/* Información del curso */}
                <div className="bg-white/5 rounded-xl p-4 space-y-3 border border-white/5">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">Nombre del curso</p>
                    <p className="font-bold text-white text-lg">{createdCourse.name}</p>
                  </div>
                  <div className="h-px bg-white/10"></div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">Periodo</p>
                    <p className="font-medium text-cyan-400">{createdCourse.academicTerm}</p>
                  </div>
                </div>

                {/* Código de acceso */}
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse"></span>
                    Código de Acceso Generado
                  </p>
                  <div className="flex items-stretch space-x-2">
                    <div className="flex-1 bg-black/40 border border-cyan-500/30 rounded-lg p-4 flex items-center justify-center relative group">
                      <div className="absolute inset-0 bg-cyan-500/5 rounded-lg group-hover:bg-cyan-500/10 transition-colors"></div>
                      <p className="text-3xl font-mono font-bold text-cyan-400 tracking-widest relative z-10">
                        {createdCourse.accessCode}
                      </p>
                    </div>
                    <button
                      onClick={copyAccessCode}
                      className="px-4 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 transition-all shadow-lg shadow-cyan-900/30 border border-cyan-400/20 flex items-center justify-center"
                      title="Copiar código"
                    >
                      <Copy className="w-6 h-6" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-3 text-center">
                    Comparte este código de seguridad con tus estudiantes.
                  </p>
                </div>

                {/* Botón continuar */}
                <Button
                  onClick={handleCloseModal}
                  variant="primary"
                  className="w-full bg-slate-800 hover:bg-slate-700 border border-white/10 text-white py-3"
                >
                  Volver al Dashboard
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Toast de notificaciones */}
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

export default CreateCourse;