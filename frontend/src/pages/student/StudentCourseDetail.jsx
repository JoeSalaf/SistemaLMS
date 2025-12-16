import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Toast from '../../components/common/Toast';
import { 
  ArrowLeft, BookOpen, FileText, Link as LinkIcon, Calendar, 
  Download, Eye, Folder, AlertCircle, Loader, ExternalLink,
  Film, Image as ImageIcon, FileCode, File, Layers
} from 'lucide-react';
import courseService from '../../services/courseService';

const StudentCourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState('');
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });

  useEffect(() => {
    loadCourseData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const loadCourseData = async () => {
    try {
      setLoading(true);
      
      const courseResponse = await courseService.getCourseById(courseId);
      if (courseResponse.success) {
        setCourse(courseResponse.data.course);
      }

      const categoriesResponse = await courseService.getCourseCategories(courseId);
      if (categoriesResponse.success) {
        setCategories(categoriesResponse.data.categories || []);
      }
    } catch (err) {
      console.error('Error cargando curso:', err);
      setError('Error al cargar el curso');
      setToast({
        isOpen: true,
        message: '❌ Error al cargar el curso',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // --- Helpers de Funcionalidad ---

  const handleDownload = async (file) => {
    try {
      const response = await fetch(file.fileUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      
      let extension = '';
      if (file.fileType === 'PDF') extension = '.pdf';
      else if (file.fileType === 'IMAGE') {
        const match = file.mimeType?.match(/image\/(.*)/);
        extension = match ? `.${match[1]}` : '.jpg';
      } else if (file.fileType === 'VIDEO') {
        const match = file.mimeType?.match(/video\/(.*)/);
        extension = match ? `.${match[1]}` : '.mp4';
      }
      
      link.download = file.filename || file.title + extension;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      
      setToast({
        isOpen: true,
        message: `✅ Descargando: ${file.filename || file.title}`,
        type: 'success'
      });
    } catch (error) {
      console.error('Error descargando archivo:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al descargar el archivo',
        type: 'error'
      });
    }
  };

  const handleViewLink = (link) => {
    if (link.url) {
      window.open(link.url, '_blank', 'noopener,noreferrer');
      setToast({
        isOpen: true,
        message: '🔗 Abriendo enlace en nueva pestaña',
        type: 'success'
      });
    } else {
      setToast({
        isOpen: true,
        message: '⚠️ URL no disponible',
        type: 'warning'
      });
    }
  };

  // --- Helpers Visuales ---

  const getFileIcon = (file) => {
    const extension = file.filename?.split('.').pop()?.toLowerCase();
    const mimeType = file.mimeType?.toLowerCase();

    if (mimeType?.includes('pdf') || extension === 'pdf') {
      return <FileText className="w-6 h-6 text-red-400 drop-shadow-md" />;
    }
    if (mimeType?.includes('video') || ['mp4', 'avi', 'mov', 'mkv'].includes(extension)) {
      return <Film className="w-6 h-6 text-purple-400 drop-shadow-md" />;
    }
    if (mimeType?.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(extension)) {
      return <ImageIcon className="w-6 h-6 text-emerald-400 drop-shadow-md" />;
    }
    if (['doc', 'docx', 'txt', 'rtf'].includes(extension)) {
      return <FileCode className="w-6 h-6 text-blue-400 drop-shadow-md" />;
    }
    return <File className="w-6 h-6 text-slate-400" />;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A';
    const mb = bytes / (1024 * 1024);
    if (mb < 1) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${mb.toFixed(2)} MB`;
  };

  const getYoutubeThumbnail = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11)
      ? `https://img.youtube.com/vi/${match[2]}/mqdefault.jpg`
      : null;
  };

  // --- Renderizado ---

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] bg-slate-900/80 rounded-xl border border-white/5 backdrop-blur-sm">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-500 blur-xl opacity-20 animate-pulse"></div>
            <Loader className="relative w-16 h-16 text-cyan-400 animate-spin" />
          </div>
          <p className="mt-4 text-cyan-200 font-medium tracking-wide">Desencriptando curso...</p>
        </div>
      </Layout>
    );
  }

  if (error || !course) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto p-6 bg-slate-900/80 rounded-xl border border-white/10 backdrop-blur-md">
          <button
            onClick={() => navigate('/student/dashboard')}
            className="flex items-center space-x-2 text-slate-400 hover:text-cyan-400 mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver al Dashboard</span>
          </button>
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-8 rounded-xl flex flex-col items-center justify-center text-center">
             <AlertCircle className="w-12 h-12 mb-3 opacity-80" />
            <h2 className="text-xl font-bold">{error || 'Curso no encontrado'}</h2>
            <p className="text-red-300/70 mt-2">No pudimos acceder a los datos solicitados.</p>
          </div>
        </div>
      </Layout>
    );
  }

  const totalFiles = categories.reduce((sum, cat) => sum + (cat.files?.length || 0), 0);
  const totalLinks = categories.reduce((sum, cat) => sum + (cat.externalLinks?.length || 0), 0);

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-8 p-4 md:p-6 pb-20">
        
        {/* Header Curso - Estilo Tech Glass */}
        <div className="relative overflow-hidden bg-slate-900/80 border border-white/10 rounded-2xl p-8 shadow-2xl backdrop-blur-md group">
          {/* Fondo ambiental animado */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none group-hover:bg-blue-600/30 transition-all duration-700"></div>
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none"></div>

          <button
            onClick={() => navigate('/student/dashboard')}
            className="relative z-10 mb-6 flex items-center space-x-2 text-slate-400 hover:text-cyan-400 transition-colors group/btn"
          >
            <ArrowLeft className="w-5 h-5 transition-transform group-hover/btn:-translate-x-1" />
            <span className="font-medium text-sm uppercase tracking-wide">Volver a mis cursos</span>
          </button>
          
          <div className="relative z-10 flex flex-col md:flex-row items-start justify-between gap-6">
            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-lg">
                  {course.name}
                </h1>
                <p className="text-xl text-cyan-300/80 mt-2 flex items-center">
                   <span className="w-2 h-2 bg-cyan-400 rounded-full mr-3 animate-pulse"></span>
                   Prof. {course.professor?.name}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 mt-4">
                <div className="flex items-center space-x-2 bg-slate-800/50 border border-white/10 rounded-lg px-3 py-1.5 text-slate-300">
                  <Calendar className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-medium">{course.academicTerm}</span>
                </div>
                <div className="flex items-center space-x-2 bg-slate-800/50 border border-white/10 rounded-lg px-3 py-1.5 text-slate-300">
                  <Folder className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-medium">{categories.length} Categorías</span>
                </div>
                <div className="flex items-center space-x-2 bg-slate-800/50 border border-white/10 rounded-lg px-3 py-1.5 text-slate-300">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-medium">{totalFiles} Archivos</span>
                </div>
                <div className="flex items-center space-x-2 bg-slate-800/50 border border-white/10 rounded-lg px-3 py-1.5 text-slate-300">
                  <LinkIcon className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium">{totalLinks} Enlaces</span>
                </div>
              </div>
            </div>

            <div className="hidden md:block bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 p-6 rounded-2xl shadow-lg shadow-cyan-900/20">
              <BookOpen className="w-16 h-16 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" />
            </div>
          </div>
        </div>

        {/* Descripción */}
        {course.description && (
          <div className="bg-slate-900/60 border border-white/10 rounded-xl p-6 backdrop-blur-sm shadow-lg">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-cyan-500" />
              <span>Sinopsis del Curso</span>
            </h3>
            <p className="text-slate-300 leading-relaxed font-light">{course.description}</p>
          </div>
        )}

        {/* Contenido por categorías */}
        {categories.length === 0 ? (
          <div className="bg-slate-900/50 border border-yellow-500/30 rounded-xl p-12 text-center shadow-2xl">
            <div className="bg-yellow-500/10 p-4 rounded-full mb-4 inline-block border border-yellow-500/20">
              <AlertCircle className="w-12 h-12 text-yellow-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Sin contenido disponible</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              El profesor aún no ha cargado los módulos digitales para este curso.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {categories.map((category, index) => (
              <div 
                key={category.id} 
                className="bg-slate-900/60 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md shadow-xl transition-all hover:shadow-2xl hover:border-white/20"
              >
                {/* Header de Categoría */}
                <div className="relative p-6 border-b border-white/5 overflow-hidden">
                    <div 
                        className="absolute inset-0 opacity-10 pointer-events-none"
                        style={{ backgroundColor: category.color || '#06b6d4' }} 
                    />
                    
                  <div className="relative z-10 flex items-center space-x-4">
                    <div 
                      className="p-3 rounded-xl shadow-lg border border-white/10 text-white"
                      style={{ 
                          backgroundColor: (category.color || '#3B82F6') + '40',
                          boxShadow: `0 0 20px ${(category.color || '#3B82F6')}40`
                        }}
                    >
                      <span className="text-2xl drop-shadow-md">{category.icon || '📚'}</span>
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-2xl font-bold text-white tracking-tight">{category.name}</h2>
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-white/10 text-slate-300 px-2 py-0.5 rounded border border-white/10">
                                Módulo {index + 1}
                            </span>
                        </div>
                      {category.description && (
                        <p className="text-slate-400 text-sm font-light">{category.description}</p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-8">
                  
                  {/* === SECCIÓN DE ARCHIVOS === */}
                  {category.files && category.files.length > 0 && (
                    <div className="animate-fade-in-up">
                      <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-widest mb-4 flex items-center space-x-2 opacity-80">
                        <FileText className="w-4 h-4" />
                        <span>Archivos del Sistema</span>
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {category.files.map((file) => {
                          const isImage = file.fileType === 'IMAGE' || file.mimeType?.includes('image');
                          
                          return (
                            <div
                              key={file.id}
                              className="group relative flex items-center p-3 rounded-xl border border-white/5 bg-slate-950/50 hover:bg-slate-900 hover:border-cyan-500/30 transition-all duration-300 overflow-hidden"
                            >
                              {/* Contenedor de Miniatura o Icono (64px) */}
                              <div className="flex-shrink-0 w-16 h-16 mr-4 rounded-lg overflow-hidden bg-slate-800/80 border border-white/10 group-hover:border-cyan-500/30 transition-colors relative">
                                {isImage ? (
                                  <img 
                                    src={file.fileUrl} 
                                    alt={file.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                  />
                                ) : null}
                                
                                {/* Fallback: Icono si no es imagen o si falla la carga */}
                                <div className={`w-full h-full flex items-center justify-center ${isImage ? 'hidden' : 'flex'}`}>
                                  {getFileIcon(file)}
                                </div>
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-200 truncate group-hover:text-cyan-300 transition-colors">
                                  {file.title || file.filename || 'Archivo'}
                                </p>
                                <div className="flex items-center space-x-3 mt-1">
                                  <span className="text-xs text-slate-500 font-mono">
                                    {formatFileSize(file.fileSize)}
                                  </span>
                                  {file.filename && (
                                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 rounded border border-white/5 uppercase">
                                      {file.filename.split('.').pop()}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <button
                                onClick={() => handleDownload(file)}
                                className="flex-shrink-0 p-2.5 bg-slate-800 text-slate-400 rounded-lg border border-white/10 hover:bg-cyan-600 hover:text-white hover:border-cyan-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-all duration-300 ml-2"
                                title="Descargar archivo"
                              >
                                <Download className="w-5 h-5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* === SECCIÓN DE ENLACES === */}
                  {category.externalLinks && category.externalLinks.length > 0 && (
                    <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                      <h3 className="text-sm font-bold text-purple-400 uppercase tracking-widest mb-4 flex items-center space-x-2 opacity-80 mt-6">
                        <LinkIcon className="w-4 h-4" />
                        <span>Conexiones Externas</span>
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {category.externalLinks.map((link) => {
                          const youtubeThumb = getYoutubeThumbnail(link.url);
                          
                          return (
                            <div
                              key={link.id}
                              className="group relative flex items-center p-3 rounded-xl border border-white/5 bg-slate-950/50 hover:bg-slate-900 hover:border-purple-500/30 transition-all duration-300"
                            >
                              {/* Contenedor de Miniatura o Icono (64px) */}
                              <div className="flex-shrink-0 w-16 h-16 mr-4 rounded-lg overflow-hidden bg-slate-800/80 border border-white/10 group-hover:border-purple-500/30 transition-colors relative">
                                {youtubeThumb ? (
                                  <>
                                    <img 
                                      src={youtubeThumb} 
                                      alt="Youtube Thumbnail"
                                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                                    />
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                      <div className="bg-black/50 rounded-full p-1 backdrop-blur-sm">
                                        <Film className="w-3 h-3 text-white" />
                                      </div>
                                    </div>
                                  </>
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <ExternalLink className="w-6 h-6 text-purple-400 drop-shadow-md" />
                                  </div>
                                )}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-slate-200 truncate group-hover:text-purple-300 transition-colors">
                                  {link.title || 'Recurso Externo'}
                                </p>
                                {link.description && (
                                  <p className="text-xs text-slate-500 truncate mt-0.5 max-w-[90%]">
                                    {link.description}
                                  </p>
                                )}
                                {link.url && (
                                  <p className="text-[10px] text-purple-400/70 truncate mt-1 font-mono">
                                    {new URL(link.url).hostname}
                                  </p>
                                )}
                              </div>

                              <button
                                onClick={() => handleViewLink(link)}
                                className="flex-shrink-0 p-2.5 bg-slate-800 text-slate-400 rounded-lg border border-white/10 hover:bg-purple-600 hover:text-white hover:border-purple-500 hover:shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all duration-300 ml-2"
                                title="Acceder al enlace"
                              >
                                <Eye className="w-5 h-5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Sin contenido en la categoría */}
                  {(!category.files || category.files.length === 0) &&
                    (!category.externalLinks || category.externalLinks.length === 0) && (
                      <div className="text-center py-8 border border-dashed border-slate-700 rounded-xl bg-slate-900/30">
                        <Folder className="w-12 h-12 text-slate-700 mx-auto mb-2" />
                        <p className="text-slate-500 font-medium">Categoría Vacía</p>
                        <p className="text-xs text-slate-600">Sin datos cargados en este sector</p>
                      </div>
                    )}
                </div>
              </div>
            ))}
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

export default StudentCourseDetail;