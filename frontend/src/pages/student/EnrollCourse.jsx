import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Toast from '../../components/common/Toast';
import { ArrowLeft, KeyRound, BookOpen, AlertCircle } from 'lucide-react';
import courseService from '../../services/courseService';

const EnrollCourse = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [courseCode, setCourseCode] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });

  const handleEnroll = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!courseCode.trim()) {
      setError('Por favor ingresa el código del curso');
      setLoading(false);
      return;
    }

    try {
      const response = await courseService.enrollCourse(courseCode.toUpperCase().trim());
      
      if (response.success) {
        setToast({
          isOpen: true,
          message: '✅ ¡Inscripción confirmada! Accediendo al sistema...',
          type: 'success'
        });
        
        setTimeout(() => {
          navigate('/student/dashboard');
        }, 2000);
      } else {
        setError(response.message || 'Error al inscribirse');
        setToast({
          isOpen: true,
          message: '❌ ' + (response.message || 'Error al inscribirse'),
          type: 'error'
        });
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Error al inscribirse al curso';
      setError(errorMsg);
      setToast({
        isOpen: true,
        message: '❌ ' + errorMsg,
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Clases reutilizables para el input Tech Glass
  const inputClasses = "w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all shadow-inner uppercase tracking-wider font-mono";

  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md relative">
            
          {/* Efectos de fondo ambiental (Glows) */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-64 h-64 bg-blue-600/20 rounded-full blur-[80px] pointer-events-none"></div>

          {/* Header */}
          <div className="mb-8 relative z-10">
            <button
              onClick={() => navigate('/student/dashboard')}
              className="group flex items-center space-x-2 text-slate-400 hover:text-cyan-400 mb-6 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
              <span>Volver al dashboard</span>
            </button>
            <h1 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-lg">
              Inscribirse a un <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Curso</span>
            </h1>
            <p className="text-cyan-200/70 mt-2">
              Ingresa el código de acceso proporcionado por tu instructor.
            </p>
          </div>

          {/* Card Principal Tech Glass */}
          <div className="relative bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl p-8 overflow-hidden">
            {/* Borde superior brillante */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-50" />

            <div className="flex justify-center mb-8">
              <div className="relative group">
                <div className="absolute inset-0 bg-cyan-500 blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                <div className="relative bg-slate-800/80 p-5 rounded-2xl border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
                  <BookOpen className="w-10 h-10 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                </div>
              </div>
            </div>

            <form onSubmit={handleEnroll} className="space-y-6">
              {/* Código del curso */}
              <div>
                <label className="block text-sm font-bold text-cyan-300/80 mb-2 uppercase tracking-wide">
                  Código de Acceso
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <KeyRound className="w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  </div>
                  <input
                    type="text"
                    value={courseCode}
                    onChange={(e) => {
                      setCourseCode(e.target.value);
                      setError('');
                    }}
                    placeholder="Ej: FISICA-101"
                    className={inputClasses}
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2 flex items-center">
                  <span className="inline-block w-1.5 h-1.5 bg-cyan-500 rounded-full mr-2"></span>
                  El código se convierte automáticamente a mayúsculas
                </p>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center shadow-lg shadow-red-500/5 animate-shake">
                  <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Info Box */}
              <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4">
                <p className="text-sm text-blue-300/90 flex items-start">
                  <span className="mr-2 text-lg">💡</span>
                  <span>
                    Si no dispones de un código válido, contacta directamente con tu profesor para solicitarlo.
                  </span>
                </p>
              </div>

              {/* Botón */}
              <button
                type="submit"
                disabled={loading}
                className="w-full relative overflow-hidden bg-cyan-600 hover:bg-cyan-500 text-white py-3.5 rounded-lg font-bold transition-all duration-300 shadow-lg shadow-cyan-500/30 border border-cyan-400/50 hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <span className="relative z-10 flex items-center justify-center space-x-2">
                    {loading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            <span>Validando código...</span>
                        </>
                    ) : (
                        <span>Confirmar Inscripción</span>
                    )}
                </span>
                {/* Brillo al pasar el mouse */}
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </button>
            </form>
          </div>

          {/* Toast */}
          <Toast
            isOpen={toast.isOpen}
            message={toast.message}
            type={toast.type}
            onClose={() => setToast({ ...toast, isOpen: false })}
          />
        </div>
      </div>
    </Layout>
  );
};

export default EnrollCourse;