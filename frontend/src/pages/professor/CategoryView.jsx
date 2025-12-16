import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import ConfirmModal from '../../components/common/ConfirmModal';
import Toast from '../../components/common/Toast';
import UploadFilesModal from '../../components/professor/UploadFilesModal';
import AddLinkModal from '../../components/professor/AddLinkModal';
import {
  ArrowLeft,
  Upload,
  Link as LinkIcon,
  FileText,
  Image as ImageIcon,
  Video,
  Download,
  Trash2,
  File,
  Eye,
  FolderOpen,
  ExternalLink
} from 'lucide-react';
import categoryService from '../../services/categoryService';
import fileService from '../../services/fileService';
import externalLinkService from '../../services/externalLinkService';

const CategoryView = () => {
  const { courseId, categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [files, setFiles] = useState([]);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddLinkModal, setShowAddLinkModal] = useState(false);
  const [showDeleteFileModal, setShowDeleteFileModal] = useState(false);
  const [showDeleteLinkModal, setShowDeleteLinkModal] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [linkToDelete, setLinkToDelete] = useState(null);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });

  // --- Función auxiliar para extraer miniatura de YouTube ---
  const getYoutubeThumbnail = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11)
      ? `https://img.youtube.com/vi/${match[2]}/hqdefault.jpg`
      : null;
  };

  // --- Lógica de Carga de Datos ---
  useEffect(() => {
    loadCategoryData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId]);

  const loadCategoryData = async () => {
    try {
      setLoading(true);

      const categoryResponse = await categoryService.getCategoryById(categoryId);
      if (categoryResponse?.success) {
        setCategory(categoryResponse.data);
      }

      const filesResponse = await fileService.getFilesByCategory(categoryId);
      setFiles(filesResponse?.files || []);

      const linksResponse = await externalLinkService.getLinksByCategory(categoryId);
      setLinks(linksResponse?.links || []);

    } catch (error) {
      console.error('Error cargando datos:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al cargar los datos',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  // --- Funciones de Eliminación ---

  const handleDeleteFile = (file) => {
    setFileToDelete(file);
    setShowDeleteFileModal(true);
  };

  const confirmDeleteFile = async () => {
    try {
      const response = await fileService.deleteFile(fileToDelete.id);
      if (response?.message === 'Archivo eliminado exitosamente') {
        setShowDeleteFileModal(false);
        setFileToDelete(null);
        setToast({
          isOpen: true,
          message: '✅ Archivo eliminado exitosamente',
          type: 'success'
        });
        await loadCategoryData();
      } else {
         throw new Error('No se pudo eliminar el archivo.');
      }
    } catch (error) {
      console.error('Error eliminando archivo:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al eliminar el archivo',
        type: 'error'
      });
    }
  };

  const handleDeleteLink = (link) => {
    setLinkToDelete(link);
    setShowDeleteLinkModal(true);
  };

  const confirmDeleteLink = async () => {
    try {
      const response = await externalLinkService.deleteLink(linkToDelete.id);
      if (response?.message === 'Enlace eliminado exitosamente') {
        setShowDeleteLinkModal(false);
        setLinkToDelete(null);
        setToast({
          isOpen: true,
          message: '✅ Enlace eliminado exitosamente',
          type: 'success'
        });
        await loadCategoryData();
      } else {
        throw new Error('No se pudo eliminar el enlace.');
      }
    } catch (error) {
      console.error('Error eliminando enlace:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al eliminar el enlace',
        type: 'error'
      });
    }
  };

  // --- Funciones de Interacción ---

  const handleLinkClick = async (link) => {
    try {
      await externalLinkService.getLinkById(link.id); 
      window.open(link.url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error al registrar click, abriendo directamente:', error);
      window.open(link.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDownload = async (file) => {
    try {
      const response = await fetch(file.fileUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      
      let extension = '';
      if (file.fileType === 'PDF') extension = '.pdf';
      else if (file.mimeType) {
        const mimePart = file.mimeType.split('/')[1];
        extension = mimePart ? `.${mimePart}` : '';
      }
      
      link.download = (file.filename || file.title) + extension;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

    } catch (error) {
      console.error('Error descargando archivo:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al descargar el archivo',
        type: 'error'
      });
    }
  };

  const handleViewFile = (file) => {
    if (file.fileType === 'PDF' && file.fileUrl) {
      const viewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(file.fileUrl)}&embedded=true`;
      window.open(viewerUrl, '_blank', 'noopener,noreferrer');
    } else {
      window.open(file.fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleUploadSuccess = (message) => {
    setToast({
      isOpen: true,
      message: '✅ ' + message,
      type: 'success'
    });
    loadCategoryData();
  };

  // --- Utilidades de Formato ---

  const formatFileSize = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), sizes.length - 1);
    const value = Math.round((bytes / Math.pow(k, i)) * 100) / 100;
    return `${value} ${sizes[i]}`;
  };

  const filesByType = {
    images: files.filter(f => f.fileType === 'IMAGE'),
    pdfs: files.filter(f => f.fileType === 'PDF'),
    videos: files.filter(f => f.fileType === 'VIDEO'),
    others: files.filter(f => f.fileType === 'OTHER')
  };

  // --- Componentes de Visualización ---

  const FileSection = ({ title, icon: Icon, files = [], color = {} }) => {
    if (!Array.isArray(files) || files.length === 0) return null;

    const { text = 'text-cyan-400', bgIcon = 'bg-cyan-500/10', border = 'border-cyan-500/30', glow = 'shadow-cyan-500/50' } = color;

    const handleImgError = (e) => {
      e.currentTarget.src =
        'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="300" height="160"%3E%3Crect fill="%231E293B" width="300" height="160"/%3E%3Ctext fill="%2364748B" x="50%25" y="50%25" text-anchor="middle" dy=".3em" font-family="Arial" font-size="14"%3EContenido no disponible%3C/text%3E%3C/svg%3E';
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-3 pb-3 border-b border-white/10">
          <div className={`p-2 rounded-lg border border-white/20 ${bgIcon}`}>
            {Icon ? <Icon className={`w-5 h-5 ${text}`} /> : null}
          </div>
          <h3 className="text-xl font-bold text-white">
            {title} ({files.length})
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {files.map((file) => (
            <div
              key={file.id}
              className={`group relative bg-slate-900/50 border border-white/10 rounded-xl overflow-hidden shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-2xl hover:${border}`}
            >
              <div className={`relative h-48 overflow-hidden bg-slate-800/50`}>
                {file?.fileType === 'IMAGE' ? (
                  <img
                    src={file.fileUrl}
                    alt={file.title || 'Imagen'}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    onError={handleImgError}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className={`p-4 rounded-full mb-3 shadow-lg ${bgIcon} border border-white/10`}>
                      {Icon ? <Icon className={`w-10 h-10 ${text}`} /> : null}
                    </div>
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                      {file?.fileType || 'ARCHIVO'}
                    </span>
                  </div>
                )}

                <div className={`absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3`}>
                  <button
                    onClick={() => handleViewFile(file)}
                    className={`p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors shadow-lg border border-white/20 ${text} hover:shadow-lg hover:${glow}`}
                    title="Ver archivo"
                  >
                    <Eye className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handleDownload(file)}
                    className={`p-3 bg-cyan-600 text-white rounded-full hover:bg-cyan-500 transition-colors shadow-lg ${glow}`}
                    title="Descargar"
                  >
                    <Download className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => handleDeleteFile(file)}
                    className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-lg"
                    title="Eliminar"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <h4 className="font-bold text-white text-base line-clamp-2" title={file.title}>
                  {file.title || 'Sin título'}
                </h4>
                
                {/* MODIFICACIÓN: Solo mostrar descripción si existe */}
                {file.description && (
                  <p className="text-sm text-slate-400 line-clamp-2">
                      {file.description}
                  </p>
                )}

                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-sm">
                  <div className={`flex items-center space-x-1 px-3 py-1 rounded-full ${bgIcon} ${text} font-semibold border border-white/10`}>
                    <Download className="w-4 h-4" />
                    <span>{file.downloadCount ?? 0}</span>
                  </div>
                  <span className="text-slate-500">
                    {formatFileSize(file.fileSize)}
                  </span>
                </div>
              </div>

              <div className={`absolute inset-0 border-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none ${border} ${glow}`}></div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // --- Renderizado Principal ---

  if (loading) {
    return <Loading message="Cargando categoría y recursos..." />;
  }

  if (!category) {
    return (
      <Layout>
        <div className="text-center py-12 bg-slate-900 text-white">
          <p className="text-slate-400">Categoría no encontrada</p>
          <Button onClick={() => navigate('/professor/courses/' + courseId)} className="mt-4">
            Volver al Curso
          </Button>
        </div>
      </Layout>
    );
  }

  const totalFiles = files.length;
  const totalLinks = links.length;

  return (
    <Layout>
      <div className="space-y-8 p-4 md:p-8 bg-slate-900/80 rounded-lg backdrop-blur-md border border-white/10">
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/professor/courses/' + courseId)}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-full shadow-md transition-colors border border-white/20 text-slate-300 hover:text-white"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center space-x-3">
              <div
                className="text-5xl p-4 rounded-xl shadow-lg flex-shrink-0 border border-white/20"
                style={{
                  backgroundColor: (category.color || '#0000FF') + '30',
                  border: '2px solid ' + (category.color || '#0000FF') + '60'
                }}
              >
                <span className="text-white drop-shadow-lg">{category.icon || '📚'}</span>
              </div>
              <div>
                <h1 className="text-4xl font-extrabold text-white">{category.name}</h1>
                <p className="text-lg text-cyan-300/80 mt-1">
                  {category.description || 'Contenido del curso'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* --- Estadísticas y Acciones Rápidas --- */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="col-span-1 bg-slate-800/50 border border-cyan-500/30 rounded-xl p-4 shadow-xl">
            <div className="flex items-center space-x-3">
              <ImageIcon className="w-8 h-8 text-cyan-400 drop-shadow-md" />
              <div>
                <p className="text-sm text-slate-400">Imágenes</p>
                <p className="text-2xl font-bold text-white">{filesByType.images.length}</p>
              </div>
            </div>
          </div>
          <div className="col-span-1 bg-slate-800/50 border border-red-500/30 rounded-xl p-4 shadow-xl">
            <div className="flex items-center space-x-3">
              <FileText className="w-8 h-8 text-red-400 drop-shadow-md" />
              <div>
                <p className="text-sm text-slate-400">PDFs</p>
                <p className="text-2xl font-bold text-white">{filesByType.pdfs.length}</p>
              </div>
            </div>
          </div>
          <div className="col-span-1 bg-slate-800/50 border border-purple-500/30 rounded-xl p-4 shadow-xl">
            <div className="flex items-center space-x-3">
              <Video className="w-8 h-8 text-purple-400 drop-shadow-md" />
              <div>
                <p className="text-sm text-slate-400">Videos</p>
                <p className="text-2xl font-bold text-white">{filesByType.videos.length}</p>
              </div>
            </div>
          </div>
          <div className="col-span-1 bg-slate-800/50 border border-green-500/30 rounded-xl p-4 shadow-xl">
            <div className="flex items-center space-x-3">
              <LinkIcon className="w-8 h-8 text-green-400 drop-shadow-md" />
              <div>
                <p className="text-sm text-slate-400">Enlaces</p>
                <p className="text-2xl font-bold text-white">{totalLinks}</p>
              </div>
            </div>
          </div>

          <div className="col-span-1 flex flex-col space-y-3">
            <Button
              variant="primary"
              onClick={() => setShowUploadModal(true)}
              className="w-full justify-center flex items-center space-x-2 bg-cyan-600 hover:bg-cyan-500 transition-colors text-white font-bold py-3 shadow-lg shadow-cyan-500/30 border border-cyan-400/50"
            >
              <Upload className="w-5 h-5" />
              <span>Subir Archivos</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowAddLinkModal(true)}
              className="w-full justify-center flex items-center space-x-2 text-cyan-400 border-cyan-400/50 hover:bg-cyan-900/50 transition-colors font-bold py-3 shadow-lg shadow-white/5"
            >
              <LinkIcon className="w-5 h-5" />
              <span>Agregar Enlace</span>
            </Button>
          </div>
        </div>

        <hr className="my-8 border-t border-white/10" />

        {/* --- Contenido --- */}
        {totalFiles === 0 && totalLinks === 0 ? (
          <div className="bg-slate-900/50 border border-white/10 rounded-xl p-12 text-center shadow-2xl">
            <FolderOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-xl font-medium text-slate-300 mb-2">Contenido Vacío</p>
            <p className="text-slate-500">
              Esta sección está lista. Utiliza los botones de arriba para empezar a subir material.
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            
            {filesByType.images.length > 0 && (
              <FileSection
                title="Imágenes"
                icon={ImageIcon}
                files={filesByType.images}
                color={{ text: 'text-cyan-400', bgIcon: 'bg-cyan-500/10', border: 'border-cyan-400', glow: 'shadow-cyan-500/50' }}
              />
            )}

            {filesByType.pdfs.length > 0 && (
              <FileSection
                title="Documentos PDF"
                icon={FileText}
                files={filesByType.pdfs}
                color={{ text: 'text-red-400', bgIcon: 'bg-red-500/10', border: 'border-red-400', glow: 'shadow-red-500/50' }}
              />
            )}

            {filesByType.videos.length > 0 && (
              <FileSection
                title="Videos"
                icon={Video}
                files={filesByType.videos}
                color={{ text: 'text-purple-400', bgIcon: 'bg-purple-500/10', border: 'border-purple-400', glow: 'shadow-purple-500/50' }}
              />
            )}

            {filesByType.others.length > 0 && (
              <FileSection
                title="Otros Archivos"
                icon={File}
                files={filesByType.others}
                color={{ text: 'text-slate-400', bgIcon: 'bg-slate-700/50', border: 'border-slate-400', glow: 'shadow-slate-500/50' }}
              />
            )}

            {/* Enlaces Externos */}
            {links.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center space-x-3 pb-3 border-b border-white/10">
                  <div className={`p-2 rounded-lg border border-white/20 bg-green-500/10`}>
                    <LinkIcon className="w-5 h-5 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    Enlaces Externos ({links.length})
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {links.map((link) => {
                    const isYoutube = link.url.includes('youtube.com') || link.url.includes('youtu.be');
                    
                    // MODIFICACIÓN: Generar thumbnail automáticamente si no existe
                    const youtubeThumbnail = isYoutube ? getYoutubeThumbnail(link.url) : null;
                    const finalThumbnail = link.thumbnail || link.thumbnailUrl || youtubeThumbnail;

                    const linkIcon = isYoutube ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
                    ) : (
                      <ExternalLink className="w-5 h-5" />
                    );

                    return (
                      <div
                        key={link.id}
                        className="group relative bg-slate-900/50 border border-white/10 rounded-xl overflow-hidden shadow-xl transition-all duration-300 transform hover:-translate-y-1 hover:border-green-400/50"
                      >
                        <div className="relative h-48 overflow-hidden bg-green-900/30">
                            {finalThumbnail ? (
                                <img
                                    src={finalThumbnail}
                                    alt={link.title}
                                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                                    onError={(e) => { e.target.style.display = 'none'; }} // Si falla, mostrar el icono
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full">
                                    <div className="p-3 rounded-full bg-green-500/20 text-green-400 mb-2 border border-white/10">
                                        {linkIcon}
                                    </div>
                                    <p className="text-sm font-semibold text-slate-300 text-center line-clamp-2 mt-2 px-2">
                                        {link.url.replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0]}
                                    </p>
                                </div>
                            )}

                            <div className={`absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-3`}>
                                <button
                                  onClick={() => handleLinkClick(link)}
                                  className={`p-3 bg-white/10 text-green-400 rounded-full hover:bg-white/20 transition-colors shadow-lg border border-white/20`}
                                  title="Abrir enlace"
                                >
                                  <ExternalLink className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteLink(link)}
                                  className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-lg"
                                  title="Eliminar"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <div className="p-4 space-y-3">
                          <h4 className="font-bold text-white text-base line-clamp-2" title={link.title}>
                            {link.title}
                          </h4>
                          
                          {/* MODIFICACIÓN: Solo mostrar descripción si existe */}
                          {link.description && (
                            <p className="text-sm text-slate-400 line-clamp-2">
                                {link.description}
                            </p>
                          )}

                          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-1 px-3 py-1 rounded-full bg-green-500/10 text-green-400 font-semibold border border-white/10">
                              <Eye className="w-4 h-4" />
                              <span>{link.clicks || 0} Clicks</span>
                            </div>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-green-400 hover:text-green-300 font-semibold flex items-center space-x-1 group/link"
                              onClick={(e) => {
                                e.preventDefault();
                                handleLinkClick(link);
                              }}
                            >
                              <span>Abrir</span>
                              <ExternalLink className="w-3 h-3 transition-transform group-hover/link:translate-x-1" />
                            </a>
                          </div>
                        </div>

                        <div className="absolute inset-0 border-2 border-green-400 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-green-500/50"></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- Modales --- */}
        <UploadFilesModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          categories={[category]}
          courseId={courseId}
          onUploadSuccess={handleUploadSuccess}
        />

        <AddLinkModal
          isOpen={showAddLinkModal}
          onClose={() => setShowAddLinkModal(false)}
          categoryId={categoryId}
          categoryName={category?.name}
          onSuccess={(message) => {
            setToast({
              isOpen: true,
              message: '✅ ' + message,
              type: 'success'
            });
            loadCategoryData();
          }}
        />

        {fileToDelete && (
          <ConfirmModal
            isOpen={showDeleteFileModal}
            onClose={() => {
              setShowDeleteFileModal(false);
              setFileToDelete(null);
            }}
            onConfirm={confirmDeleteFile}
            title="¿Eliminar archivo?"
            message={
              <>
                <p className="text-slate-200">¿Estás seguro de eliminar <strong>{fileToDelete.title}</strong>?</p>
                <p className="mt-3 text-sm text-slate-400">
                  El archivo se eliminará permanentemente.
                </p>
              </>
            }
            confirmText="Eliminar"
            cancelText="Cancelar"
            type="danger"
          />
        )}

        {linkToDelete && (
          <ConfirmModal
            isOpen={showDeleteLinkModal}
            onClose={() => {
              setShowDeleteLinkModal(false);
              setLinkToDelete(null);
            }}
            onConfirm={confirmDeleteLink}
            title="¿Eliminar enlace?"
            message={
              <>
                <p className="text-slate-200">¿Estás seguro de eliminar <strong>{linkToDelete.title}</strong>?</p>
                <p className="mt-3 text-sm text-slate-400">
                  Los estudiantes ya no podrán acceder a este enlace.
                </p>
              </>
            }
            confirmText="Eliminar"
            cancelText="Cancelar"
            type="danger"
          />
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

export default CategoryView;