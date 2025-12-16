import { useState } from 'react';
import { X, Link as LinkIcon, AlertCircle, ExternalLink } from 'lucide-react';
import Button from '../common/Button';
import externalLinkService from '../../services/externalLinkService';

const AddLinkModal = ({ isOpen, onClose, categoryId, categoryName, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    url: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  if (!isOpen) return null;

  // Detectar tipo de enlace y extraer información
  const detectLinkType = (url) => {
    try {
      const urlObj = new URL(url);
      
      // YouTube
      if (urlObj.hostname.includes('youtube.com') || urlObj.hostname.includes('youtu.be')) {
        let videoId = null;
        
        if (urlObj.hostname.includes('youtu.be')) {
          videoId = urlObj.pathname.slice(1);
        } else if (urlObj.searchParams.has('v')) {
          videoId = urlObj.searchParams.get('v');
        }
        
        if (videoId) {
          return {
            type: 'youtube',
            videoId: videoId,
            thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
            embedUrl: `https://www.youtube.com/embed/${videoId}`
          };
        }
      }
      
      // Google Drive
      if (urlObj.hostname.includes('drive.google.com')) {
        return {
          type: 'google-drive',
          thumbnail: null
        };
      }
      
      // Otros enlaces
      return {
        type: 'web',
        thumbnail: null
      };
      
    } catch (error) {
      return null;
    }
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setFormData({ ...formData, url });
    
    if (validateUrl(url)) {
      const preview = detectLinkType(url);
      setPreviewData(preview);
      setErrors({ ...errors, url: '' });
    } else {
      setPreviewData(null);
      if (url) {
        setErrors({ ...errors, url: 'URL inválida' });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'El título es obligatorio';
    }
    if (!formData.url.trim()) {
      newErrors.url = 'La URL es obligatoria';
    } else if (!validateUrl(formData.url)) {
      newErrors.url = 'URL inválida';
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const linkData = {
        categoryId: categoryId,
        title: formData.title.trim(),
        url: formData.url.trim(),
        description: formData.description.trim() || null,
        thumbnail: previewData?.thumbnail || null
      };
      
      const response = await externalLinkService.createLink(linkData);
      
      if (response.message) {
        onSuccess('Enlace agregado exitosamente');
        handleClose();
      }
    } catch (error) {
      console.error('Error:', error);
      setErrors({ 
        submit: error.response?.data?.error || 'Error al crear el enlace. Intenta nuevamente.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({ title: '', url: '', description: '' });
    setErrors({});
    setPreviewData(null);
    setIsSubmitting(false);
    onClose();
  };

  // --- RENDERIZADO OSCURO ---
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-500/10 p-2 rounded-lg border border-purple-500/20">
              <LinkIcon className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Agregar Enlace Externo</h2>
              <p className="text-sm text-slate-400">Categoría: <span className="text-white">{categoryName}</span></p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Contenido */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
          {/* URL Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              URL del enlace <span className="text-purple-400">*</span>
            </label>
            <input
              type="text"
              value={formData.url}
              onChange={handleUrlChange}
              placeholder="https://www.youtube.com/watch?v=..."
              className={`w-full px-4 py-3 bg-black/30 border rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all ${
                errors.url ? 'border-red-500/50 focus:ring-red-500/50' : 'border-white/10'
              }`}
            />
            {errors.url && (
              <p className="mt-1 text-sm text-red-400 flex items-center space-x-1">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.url}</span>
              </p>
            )}
          </div>

          {/* Preview Card */}
          {previewData && (
            <div className="bg-slate-800/50 p-4 rounded-xl border border-white/10 animate-fade-in-up">
              <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wider">Vista previa detectada</p>
              
              {previewData.type === 'youtube' && previewData.thumbnail && (
                <div className="relative group overflow-hidden rounded-lg border border-white/10">
                  <img
                    src={previewData.thumbnail}
                    alt="YouTube thumbnail"
                    className="w-full h-48 object-cover transform group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = `https://img.youtube.com/vi/${previewData.videoId}/hqdefault.jpg`;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                    <div className="bg-red-600/90 text-white px-4 py-2 rounded-full flex items-center space-x-2 shadow-lg backdrop-blur-md border border-white/20">
                      <ExternalLink className="w-4 h-4" />
                      <span className="font-medium text-sm">Video de YouTube</span>
                    </div>
                  </div>
                </div>
              )}

              {previewData.type === 'google-drive' && (
                <div className="bg-blue-500/10 p-4 rounded-lg flex items-center space-x-3 border border-blue-500/20">
                  <div className="p-2 bg-blue-500/20 rounded-full">
                    <ExternalLink className="w-6 h-6 text-blue-400" />
                  </div>
                  <span className="text-blue-300 font-medium">Archivo de Google Drive</span>
                </div>
              )}

              {previewData.type === 'web' && (
                <div className="bg-green-500/10 p-4 rounded-lg flex items-center space-x-3 border border-green-500/20">
                  <div className="p-2 bg-green-500/20 rounded-full">
                    <ExternalLink className="w-6 h-6 text-green-400" />
                  </div>
                  <span className="text-green-300 font-medium">Enlace web externo</span>
                </div>
              )}
            </div>
          )}

          {/* Título Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Título del enlace <span className="text-purple-400">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ej: Tutorial de React"
              className={`w-full px-4 py-3 bg-black/30 border rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all ${
                errors.title ? 'border-red-500/50 focus:ring-red-500/50' : 'border-white/10'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-400 flex items-center space-x-1">
                <AlertCircle className="w-4 h-4" />
                <span>{errors.title}</span>
              </p>
            )}
          </div>

          {/* Descripción Textarea */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Descripción (opcional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe brevemente el contenido del enlace..."
              rows={3}
              className="w-full px-4 py-3 bg-black/30 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 outline-none transition-all resize-none"
            />
          </div>

          {/* Error General */}
          {errors.submit && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-300">{errors.submit}</p>
            </div>
          )}

          {/* Botones Footer */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-white/10">
            <Button
              type="button"
              variant="outline" // Asumiendo que Button maneja variantes o clases
              onClick={handleClose}
              disabled={isSubmitting}
              className="border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={isSubmitting}
              className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/20 border-none"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <LinkIcon className="w-4 h-4" />
                  <span>Guardar Enlace</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddLinkModal;