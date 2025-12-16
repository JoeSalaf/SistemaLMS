import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Toast from '../../components/common/Toast';
import { ArrowLeft, FolderPlus, Palette, LayoutGrid, Type, Sparkles } from 'lucide-react';
import categoryService from '../../services/categoryService';

const CreateCategory = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const [formData, setFormData] = useState({
    name: '',
    icon: '📁',
    color: '#3B82F6'
  });

  // Emojis sugeridos para iconos
  const suggestedIcons = [
    '📁', '📚', '📝', '🎓', '💡', '🔬', '🎨', 
    '📊', '🖥️', '⚡', '🎯', '🔧', '📖', '✨',
    '🚀', '💻', '🎵', '🎬', '📷', '🏆'
  ];

  // Colores sugeridos (Ajustados para Dark Mode - Más brillantes)
  const suggestedColors = [
    { name: 'Cyan Neon', value: '#06b6d4' }, // Cyan-500
    { name: 'Azul Elec', value: '#3b82f6' }, // Blue-500
    { name: 'Esmeralda', value: '#10b981' }, // Emerald-500
    { name: 'Plasma', value: '#ef4444' },    // Red-500
    { name: 'Ámbar', value: '#f59e0b' },     // Amber-500
    { name: 'Violeta', value: '#8b5cf6' },   // Violet-500
    { name: 'Fucsia', value: '#d946ef' },    // Fuchsia-500
    { name: 'Lima', value: '#84cc16' },      // Lime-500
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setToast({
        isOpen: true,
        message: '⚠️ El nombre de la categoría es obligatorio',
        type: 'warning'
      });
      return;
    }

    try {
      setLoading(true);
      
      const response = await categoryService.createCategory(courseId, {
        name: formData.name.trim(),
        icon: formData.icon,
        color: formData.color
      });

      if (response.success) {
        setToast({
          isOpen: true,
          message: '✅ Módulo de categoría inicializado',
          type: 'success'
        });
        
        setTimeout(() => {
          navigate(`/professor/courses/${courseId}`);
        }, 1500);
      } else {
        setToast({
          isOpen: true,
          message: '❌ Error al crear la categoría',
          type: 'error'
        });
      }
    } catch (error) {
      console.error('Error:', error);
      setToast({
        isOpen: true,
        message: '❌ ' + (error.response?.data?.message || 'Error al crear la categoría'),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // Clases comunes
  const labelClass = "block text-sm font-medium text-cyan-200/80 mb-2 tracking-wide uppercase text-xs";
  const sectionClass = "bg-slate-900/60 border border-white/10 rounded-xl p-6 backdrop-blur-md shadow-lg";

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-8 pb-20">
        
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(`/professor/courses/${courseId}`)}
            className="group p-2 hover:bg-white/10 rounded-lg transition-colors border border-transparent hover:border-white/10"
          >
            <ArrowLeft className="w-6 h-6 text-slate-400 group-hover:text-cyan-400 transition-colors" />
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Nueva <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Categoría</span>
            </h1>
            <p className="text-slate-400 mt-1 flex items-center">
              <FolderPlus className="w-4 h-4 mr-2 text-cyan-500" />
              Configura un nuevo contenedor de recursos
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative">
          
          {/* Nombre de Categoría */}
          <div className={sectionClass}>
            <label className={labelClass}>Identificador de Categoría</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Type className="w-5 h-5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
              </div>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Módulo 1: Fundamentos, Laboratorios..."
                className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 text-white placeholder-slate-600 transition-all outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Selector de Icono */}
            <div className={sectionClass}>
              <div className="flex items-center justify-between mb-4">
                <label className={labelClass + " mb-0"}>Icono del Sistema</label>
                <div 
                  className="w-10 h-10 flex items-center justify-center rounded-lg border border-white/10 shadow-lg transition-all duration-300"
                  style={{ 
                    backgroundColor: formData.color + '20',
                    borderColor: formData.color,
                    boxShadow: `0 0 10px ${formData.color}40`
                  }}
                >
                  <span className="text-xl">{formData.icon}</span>
                </div>
              </div>

              <div className="bg-slate-950/50 rounded-lg p-3 border border-white/5">
                <div className="grid grid-cols-5 gap-2">
                  {suggestedIcons.map((icon) => (
                    <button
                      key={icon}
                      type="button"
                      onClick={() => setFormData({ ...formData, icon })}
                      className={`text-xl p-2 rounded-md transition-all duration-200 hover:bg-white/10 ${
                        formData.icon === icon 
                          ? 'bg-white/10 ring-1 ring-cyan-500 scale-110 shadow-[0_0_10px_rgba(6,182,212,0.3)]' 
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-3 flex items-center justify-center">
                <Sparkles className="w-3 h-3 mr-1 text-cyan-500" /> Selecciona un pictograma
              </p>
            </div>

            {/* Selector de Color */}
            <div className={sectionClass}>
              <label className={labelClass}>Espectro de Color</label>
              
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 mb-4">
                {suggestedColors.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: color.value })}
                    className={`flex items-center space-x-3 p-2 rounded-lg border transition-all ${
                      formData.color === color.value 
                        ? 'bg-white/5 border-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.2)]' 
                        : 'bg-transparent border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div 
                      className="w-6 h-6 rounded-full shadow-inner"
                      style={{ backgroundColor: color.value, boxShadow: `0 0 5px ${color.value}` }}
                    />
                    <span className={`text-xs font-medium ${formData.color === color.value ? 'text-white' : 'text-slate-400'}`}>
                      {color.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Color Custom */}
              <div className="flex items-center space-x-3 pt-3 border-t border-white/5">
                <Palette className="w-4 h-4 text-slate-400" />
                <label className="text-xs text-slate-400 flex-1">Personalizado:</label>
                <div className="relative group overflow-hidden rounded border border-white/20 w-12 h-8">
                    <input
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer bg-transparent"
                    />
                </div>
              </div>
            </div>
          </div>

          {/* Preview Widget */}
          <div className="border-t border-white/10 pt-6">
            <p className={labelClass}>Vista Previa del Widget</p>
            <div className="bg-slate-900/40 p-6 rounded-xl border border-dashed border-slate-700 flex justify-center">
              <div 
                className="flex items-center space-x-4 px-8 py-4 rounded-xl text-white font-bold shadow-2xl transition-transform hover:scale-105 backdrop-blur-sm border border-white/10"
                style={{ 
                    background: `linear-gradient(135deg, ${formData.color}dd 0%, ${formData.color}99 100%)`,
                    boxShadow: `0 10px 30px -10px ${formData.color}60`
                }}
              >
                <span className="text-3xl filter drop-shadow-md">{formData.icon}</span>
                <span className="text-xl tracking-tight text-white drop-shadow-md">
                    {formData.name || 'Nombre de Categoría'}
                </span>
              </div>
            </div>
          </div>

          {/* Botones de Acción */}
          <div className="flex items-center gap-4 pt-4">
            <button
                type="button"
                onClick={() => navigate(`/professor/courses/${courseId}`)}
                className="flex-1 py-3.5 px-4 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors font-medium border border-white/5 hover:text-white"
                disabled={loading}
            >
                Cancelar Operación
            </button>
            <button
                type="submit"
                disabled={loading}
                className="flex-[2] py-3.5 px-4 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg font-bold shadow-lg shadow-cyan-900/20 border border-cyan-400/20 transition-all hover:shadow-cyan-500/30 flex items-center justify-center space-x-2"
            >
                {loading ? (
                    <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Procesando...</span>
                    </>
                ) : (
                    <>
                        <FolderPlus className="w-5 h-5" />
                        <span>Crear Categoría</span>
                    </>
                )}
            </button>
          </div>
        </form>

        {/* Info Box */}
        <div className="bg-blue-900/20 border-l-4 border-cyan-500 rounded-r-lg p-4">
          <p className="text-sm text-cyan-200/80 flex items-start gap-2">
            <LayoutGrid className="w-5 h-5 flex-shrink-0 text-cyan-400" />
            <span>
              <strong>Arquitectura del Curso:</strong> Utiliza las categorías para segmentar los módulos de aprendizaje (ej. "Unidad 1: Algoritmos", "Recursos Complementarios").
            </span>
          </p>
        </div>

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

export default CreateCategory;