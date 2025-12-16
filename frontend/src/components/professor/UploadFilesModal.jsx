import { useState, useRef } from 'react';
import { Upload, X, File, Image, Video, FileText, Loader, Check, AlertCircle, Folder } from 'lucide-react';

import Button from '../common/Button';
import fileService from '../../services/fileService';

const UploadFilesModal = ({ isOpen, onClose, categories, courseId, onUploadSuccess }) => {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Tipos de archivo permitidos (Colores ajustados para modo oscuro/neón)
  const allowedTypes = {
    'application/pdf': { icon: FileText, color: 'text-red-400', label: 'PDF' },
    'image/jpeg': { icon: Image, color: 'text-cyan-400', label: 'JPG' },
    'image/png': { icon: Image, color: 'text-cyan-400', label: 'PNG' },
    'image/gif': { icon: Image, color: 'text-cyan-400', label: 'GIF' },
    'video/mp4': { icon: Video, color: 'text-purple-400', label: 'MP4' },
    'video/quicktime': { icon: Video, color: 'text-purple-400', label: 'MOV' },
  };

  const maxFileSize = 100 * 1024 * 1024; // 100MB

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    addFiles(selectedFiles);
  };

  const addFiles = (newFiles) => {
    const validFiles = newFiles.filter(file => {
      // Validar tipo
      if (!allowedTypes[file.type]) {
        alert(`❌ Tipo de archivo no permitido: ${file.name}`);
        return false;
      }
      // Validar tamaño
      if (file.size > maxFileSize) {
        alert(`❌ Archivo muy grande: ${file.name} (máx. 100MB)`);
        return false;
      }
      return true;
    });

    const filesWithMetadata = validFiles.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file: file,
      title: file.name.replace(/\.[^/.]+$/, ''), // Sin extensión
      description: '',
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      type: file.type,
      size: file.size,
    }));

    setFiles(prev => [...prev, ...filesWithMetadata]);
  };

  const removeFile = (fileId) => {
    setFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const updateFileMetadata = (fileId, field, value) => {
    setFiles(prev =>
      prev.map(f => (f.id === fileId ? { ...f, [field]: value } : f))
    );
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!selectedCategory) {
      alert('⚠️ Por favor selecciona una categoría');
      return;
    }

    if (files.length === 0) {
      alert('⚠️ Por favor selecciona al menos un archivo');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      for (let i = 0; i < files.length; i++) {
        const fileData = files[i];
        
        await fileService.uploadFile(selectedCategory, {
          file: fileData.file,
          title: fileData.title,
          description: fileData.description,
          onProgress: (progress) => {
            const totalProgress = ((i + progress / 100) / files.length) * 100;
            setUploadProgress(Math.round(totalProgress));
          },
        });
      }

      onUploadSuccess(`${files.length} archivo(s) subido(s) exitosamente`);
      handleClose();

    } catch (error) {
      console.error('Error subiendo archivos:', error);
      alert('❌ Error al subir archivos: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      setFiles([]);
      setSelectedCategory('');
      setUploadProgress(0);
      onClose();
    }
  };

  const getFileIcon = (type) => {
    const config = allowedTypes[type] || { icon: File, color: 'text-slate-400' };
    const Icon = config.icon;
    return <Icon className={`w-8 h-8 ${config.color}`} />;
  };

  if (!isOpen) return null;

  return (
    // Overlay Oscuro
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      
      {/* Contenedor Tech Glass */}
      <div className="relative w-full max-w-3xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-white/10 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-cyan-400" />
              Subir Archivos
            </h2>
            <p className="text-cyan-200/60 text-sm mt-1">
              Agrega recursos a tu curso
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={uploading}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
          
          {/* Selector de categoría */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-2">
              <Folder className="w-4 h-4 text-cyan-400" />
              Categoría de destino <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-4 pr-10 py-3 bg-black/30 border border-white/10 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white appearance-none outline-none transition-all"
                disabled={uploading}
              >
                <option value="" className="bg-slate-900 text-slate-400">Selecciona una categoría...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-slate-900 text-white">
                    {cat.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          </div>

          {/* Drag & Drop Zone */}
          <div
            className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300 group ${
              dragActive
                ? 'border-cyan-500 bg-cyan-500/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                : 'border-white/10 hover:border-cyan-500/50 hover:bg-white/5'
            } ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="bg-slate-800 p-4 rounded-full inline-block mb-4 group-hover:scale-110 transition-transform duration-300 border border-white/5">
              <Upload className={`w-8 h-8 ${dragActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'}`} />
            </div>
            <p className="text-lg font-medium text-white mb-2">
              Arrastra y suelta archivos aquí
            </p>
            <p className="text-sm text-slate-400 mb-6">
              o haz click para examinar en tu equipo
            </p>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.gif,.mp4,.mov"
              onChange={handleFileSelect}
              className="hidden"
              disabled={uploading}
            />
            
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400"
            >
              Seleccionar Archivos
            </Button>
            
            <p className="text-xs text-slate-500 mt-4 font-mono">
              Formatos: PDF, JPG, PNG, GIF, MP4, MOV (Max. 100MB)
            </p>
          </div>

          {/* Lista de archivos seleccionados */}
          {files.length > 0 && (
            <div className="space-y-3 animate-fade-in-up">
              <h4 className="font-medium text-slate-300 flex items-center justify-between">
                <span>Archivos seleccionados</span>
                <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">{files.length}</span>
              </h4>
              
              <div className="max-h-64 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className="flex gap-4 p-3 bg-black/20 border border-white/5 rounded-xl hover:border-white/10 transition-colors group"
                  >
                    {/* Preview/Icono */}
                    <div className="flex-shrink-0">
                      {file.preview ? (
                        <img
                          src={file.preview}
                          alt={file.title}
                          className="w-16 h-16 object-cover rounded-lg border border-white/10"
                        />
                      ) : (
                        <div className="w-16 h-16 flex items-center justify-center bg-slate-800 rounded-lg border border-white/5">
                          {getFileIcon(file.type)}
                        </div>
                      )}
                    </div>

                    {/* Metadata Inputs */}
                    <div className="flex-1 space-y-2 min-w-0">
                      <input
                        type="text"
                        value={file.title}
                        onChange={(e) => updateFileMetadata(file.id, 'title', e.target.value)}
                        placeholder="Título del archivo"
                        className="w-full px-3 py-1.5 bg-transparent border-b border-white/10 focus:border-cyan-500 text-white placeholder-slate-600 text-sm outline-none transition-colors"
                        disabled={uploading}
                      />
                      <input
                        type="text"
                        value={file.description}
                        onChange={(e) => updateFileMetadata(file.id, 'description', e.target.value)}
                        placeholder="Descripción (opcional)"
                        className="w-full px-3 py-1.5 bg-transparent border-b border-white/10 focus:border-cyan-500 text-slate-300 placeholder-slate-600 text-xs outline-none transition-colors"
                        disabled={uploading}
                      />
                      <div className="flex justify-between items-center px-3">
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                          {allowedTypes[file.type]?.label} • {formatFileSize(file.size)}
                        </span>
                      </div>
                    </div>

                    {/* Botón eliminar */}
                    {!uploading && (
                      <button
                        onClick={() => removeFile(file.id)}
                        className="flex-shrink-0 self-start p-1.5 hover:bg-red-500/20 rounded-lg transition-colors text-slate-500 hover:text-red-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Barra de progreso */}
          {uploading && (
            <div className="space-y-2 bg-slate-800/50 p-4 rounded-xl border border-white/5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-cyan-400 flex items-center gap-2">
                  <Loader className="w-4 h-4 animate-spin" />
                  Subiendo archivos a la nube...
                </span>
                <span className="font-bold text-white font-mono">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 transition-all duration-300 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Buttons */}
        <div className="p-6 bg-slate-900 border-t border-white/10 flex gap-3 justify-end shrink-0">
          <Button 
            variant="outline" // Asumo que tu componente Button maneja variantes, si no, usa clases directas
            onClick={handleClose} 
            disabled={uploading}
            className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleUpload}
            disabled={uploading || files.length === 0 || !selectedCategory}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-lg shadow-cyan-900/20 border-none flex items-center gap-2"
          >
            {uploading ? (
              <>Subiendo...</>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                <span>Subir {files.length > 0 ? `(${files.length})` : ''}</span>
              </>
            )}
          </Button>
        </div>

      </div>
    </div>
  );
};

export default UploadFilesModal;