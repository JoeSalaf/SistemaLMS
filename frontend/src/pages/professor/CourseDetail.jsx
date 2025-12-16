import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
// Eliminamos Card genérico para usar nuestros divs personalizados estilo Glass
// import Card from '../../components/common/Card'; 
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import ConfirmModal from '../../components/common/ConfirmModal';
import Toast from '../../components/common/Toast';
import StudentsModal from '../../components/professor/StudentsModal';
import UploadFilesModal from '../../components/professor/UploadFilesModal';
import fileService from '../../services/fileService';
import { 
  ArrowLeft, 
  Users, 
  FolderPlus, 
  Upload, 
  Link as LinkIcon,
  Copy,
  Settings,
  Trash2,
  BookOpen,
  Activity
} from 'lucide-react';
import courseService from '../../services/courseService';
import categoryService from '../../services/categoryService';

const CourseDetail = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStudentsModal, setShowStudentsModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [showDeleteCourseModal, setShowDeleteCourseModal] = useState(false);
  const [showDeleteCategoryModal, setShowDeleteCategoryModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });

  useEffect(() => {
    loadCourseData();
  }, [courseId]);

  const handleUploadSuccess = (message) => {
    setToast({
      isOpen: true,
      message: `✅ ${message}`,
      type: 'success'
    });
    loadCourseData();
  };

  const copyAccessCode = () => {
    navigator.clipboard.writeText(course.accessCode);
    setToast({
      isOpen: true,
      message: '✅ Código copiado al portapapeles',
      type: 'success'
    });
  };

  const loadCourseData = async () => {
    try {
      setLoading(true);
      
      const courseResponse = await courseService.getCourseById(courseId);
      if (courseResponse.success) {
        const courseData = courseResponse.data?.course || courseResponse.data;
        setCourse(courseData);
      }
  
      const studentsResponse = await courseService.getCourseStudents(courseId);
      if (studentsResponse.success) {
        const studentsList = studentsResponse.data?.students || [];
        setStudents(studentsList);
      }
  
      const categoriesResponse = await categoryService.getCategoriesByCourse(courseId);
      if (categoriesResponse.success) {
        const categoriesList = categoriesResponse.data?.categories || [];
        setCategories(categoriesList);
      }
  
    } catch (error) {
      console.error('❌ Error cargando datos:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteCategory = async (categoryId, categoryName) => {
    setCategoryToDelete({ id: categoryId, name: categoryName });
    setShowDeleteCategoryModal(true);
  };
  
  const confirmDeleteCategory = async () => {
    try {
      const response = await categoryService.deleteCategory(categoryToDelete.id);
      
      if (response.success) {
        setShowDeleteCategoryModal(false);
        setToast({
          isOpen: true,
          message: 'Categoría eliminada exitosamente',
          type: 'success'
        });
        loadCourseData();
      }
    } catch (error) {
      console.error('Error eliminando categoría:', error);
      setToast({
        isOpen: true,
        message: 'Error al eliminar la categoría',
        type: 'error'
      });
    }
  };

  const handleDeleteCourse = async () => {
    try {
      const response = await courseService.deleteCourse(courseId);
      
      if (response.success) {
        setToast({
          isOpen: true,
          message: `Curso "${course.name}" eliminado exitosamente`,
          type: 'success'
        });
        setTimeout(() => {
          navigate('/professor/dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error('Error eliminando curso:', error);
      setToast({
        isOpen: true,
        message: 'Error al eliminar el curso: ' + (error.response?.data?.message || error.message),
        type: 'error'
      });
    }
  };

  if (loading) return <Loading message="Cargando detalles del curso..." />;

  if (!course) {
    return (
      <Layout>
        <div className="text-center py-12 bg-slate-900/50 backdrop-blur rounded-xl border border-white/10">
          <p className="text-slate-400">Curso no encontrado</p>
          <Button onClick={() => navigate('/professor/dashboard')} className="mt-4">
            Volver al Dashboard
          </Button>
        </div>
      </Layout>
    );
  }

  // Componente auxiliar para estilo Glass Card
  const GlassCard = ({ children, className = "" }) => (
    <div className={`bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-xl p-6 shadow-xl ${className}`}>
      {children}
    </div>
  );

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/professor/dashboard')}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                <BookOpen className="w-8 h-8 text-cyan-500" />
                {course.name}
              </h1>
              <p className="text-cyan-200/70 mt-1 font-mono flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                {course.academicTerm}
              </p>
            </div>
          </div>

          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              onClick={() => navigate(`/professor/courses/${courseId}/edit`)}
              className="flex items-center space-x-2 border-slate-600 text-slate-300 hover:bg-white/5 hover:text-white hover:border-white/30"
            >
              <Settings className="w-4 h-4" />
              <span>Configurar</span>
            </Button>
            <Button 
              variant="danger" 
              onClick={() => setShowDeleteCourseModal(true)}
              className="flex items-center space-x-2 bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500 hover:text-white transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Eliminar</span>
            </Button>
          </div>
        </div>

        {/* Información del curso GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Código de acceso (Estilo Terminal) */}
          <GlassCard className="relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="space-y-3 relative z-10">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Copy className="w-4 h-4 text-blue-400" />
                Código de Acceso
              </h3>
              
              <div className="flex items-center justify-between bg-black/40 border border-white/10 p-4 rounded-lg font-mono">
                <span className="text-2xl font-bold text-cyan-400 tracking-widest">{course.accessCode}</span>
                <button
                  onClick={copyAccessCode}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-slate-400 hover:text-white"
                  title="Copiar código"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-slate-400">
                Comparte este código con tus estudiantes para inscripciones.
              </p>
            </div>
          </GlassCard>

          {/* Estadísticas */}
          <GlassCard className="relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>
            <div className="space-y-4 relative z-10">
              <h3 className="font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                Métricas del Curso
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                  <span className="block text-2xl font-bold text-white">{students.length}</span>
                  <span className="text-xs text-slate-400">Estudiantes</span>
                </div>
                <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                  <span className="block text-2xl font-bold text-white">{categories.length}</span>
                  <span className="text-xs text-slate-400">Categorías</span>
                </div>
                <div className={`p-3 rounded-lg border ${course.isActive ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                  <span className={`block text-xl font-bold ${course.isActive ? 'text-emerald-400' : 'text-red-400'}`}>
                    {course.isActive ? 'ON' : 'OFF'}
                  </span>
                  <span className="text-xs text-slate-400">Estado</span>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Descripción */}
        {course.description && (
          <GlassCard>
            <h3 className="font-bold text-white mb-2">Descripción</h3>
            <p className="text-slate-300 leading-relaxed">{course.description}</p>
          </GlassCard>
        )}

        {/* Acciones rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <GlassCard className="md:col-span-2">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-violet-400" />
              Gestión de Contenido
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Botón Nueva Categoría */}
              <button
                onClick={() => navigate(`/professor/courses/${courseId}/categories/create`)}
                className="flex items-center space-x-4 p-5 border border-dashed border-slate-600 rounded-xl hover:border-cyan-500 hover:bg-cyan-500/10 transition-all group text-left"
              >
                <div className="bg-cyan-900/30 p-3 rounded-lg border border-cyan-500/20 group-hover:border-cyan-500/50 transition-colors">
                  <FolderPlus className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <p className="font-bold text-white group-hover:text-cyan-300 transition-colors">Nueva Categoría</p>
                  <p className="text-sm text-slate-400">Organiza tus materiales</p>
                </div>
              </button>

              {/* Botón Subir Archivos */}
              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center space-x-4 p-5 border border-dashed border-slate-600 rounded-xl hover:border-emerald-500 hover:bg-emerald-500/10 transition-all group text-left"
              >
                <div className="bg-emerald-900/30 p-3 rounded-lg border border-emerald-500/20 group-hover:border-emerald-500/50 transition-colors">
                  <Upload className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="font-bold text-white group-hover:text-emerald-300 transition-colors">Subir Archivos</p>
                  <p className="text-sm text-slate-400">PDFs, videos, imágenes</p>
                </div>
              </button>
            </div>

            {/* Tip Informativo */}
            <div className="mt-4 p-3 bg-violet-900/20 border border-violet-500/20 rounded-lg flex items-start space-x-3">
              <LinkIcon className="w-5 h-5 text-violet-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-violet-200">¿Enlaces externos?</p>
                <p className="text-violet-300/70 mt-1">
                  Entra a cualquier categoría y usa el botón "Agregar Enlace" para recursos de YouTube, Drive, etc.
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Categorías del curso */}
        <GlassCard>
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-white flex items-center space-x-2 text-xl">
              <FolderPlus className="w-6 h-6 text-cyan-500" />
              <span>Categorías ({categories.length})</span>
            </h3>
            <Button
              variant="primary"
              onClick={() => navigate(`/professor/courses/${courseId}/categories/create`)}
              className="bg-cyan-600 hover:bg-cyan-500 text-white border-none flex items-center space-x-2"
            >
              <FolderPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Nueva</span>
            </Button>
          </div>

          {categories.length === 0 ? (
            <div className="text-center py-12 bg-black/20 rounded-xl border border-white/5 border-dashed">
              <FolderPlus className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <p className="text-slate-300 font-medium text-lg">Sin categorías definidas</p>
              <p className="text-sm text-slate-500 mt-1 mb-4">
                Crea la estructura para tus estudiantes
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div
                  key={category.id}
                  onClick={() => navigate(`/professor/courses/${courseId}/categories/${category.id}`)}
                  className="group relative flex items-center space-x-3 p-4 rounded-xl cursor-pointer bg-slate-800/50 hover:bg-slate-800 transition-all border border-white/5 hover:border-white/20 shadow-lg"
                >
                  {/* Borde de color izquierdo */}
                  <div 
                    className="absolute left-0 top-4 bottom-4 w-1 rounded-r-full" 
                    style={{ backgroundColor: category.color || '#3b82f6' }}
                  ></div>

                  <div className="flex-1 flex items-center space-x-4 pl-3">
                    <span className="text-3xl filter drop-shadow-lg" style={{ textShadow: `0 0 10px ${category.color}40` }}>
                      {category.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                        {category.name}
                      </p>
                      <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                        <span className="bg-white/10 px-1.5 py-0.5 rounded text-xs">{category.filesCount || 0} archivos</span>
                        <span className="bg-white/10 px-1.5 py-0.5 rounded text-xs">{category.linksCount || 0} links</span>
                      </p>
                    </div>
                  </div>

                  {/* Botón eliminar (Hover) */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCategory(category.id, category.name);
                      }}
                      className="p-2 bg-red-500/10 hover:bg-red-500/80 rounded-lg transition-colors group/del"
                      title="Eliminar"
                    >
                      <Trash2 className="w-4 h-4 text-red-400 group-hover/del:text-white" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Estudiantes inscritos */}
        <GlassCard>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-900/30 p-2 rounded-lg">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="font-bold text-white">Estudiantes</h3>
                <p className="text-sm text-slate-400">
                  {students.length} {students.length === 1 ? 'inscrito' : 'inscritos'}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => setShowStudentsModal(true)}
              className="flex items-center space-x-2 border-slate-600 text-slate-300 hover:bg-white/5 hover:text-white"
            >
              <Users className="w-4 h-4" />
              <span>Ver Lista</span>
            </Button>
          </div>

          {/* Preview Avatars */}
          {students.length > 0 && (
            <div className="mt-6 pt-4 border-t border-white/10">
              <div className="flex -space-x-3">
                {students.slice(0, 5).map((student, index) => (
                  <div
                    key={student.id}
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 border-slate-800 text-sm bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg"
                    title={student.name}
                    style={{ zIndex: 5 - index }}
                  >
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {students.length > 5 && (
                  <div className="w-10 h-10 bg-slate-700 text-white rounded-full flex items-center justify-center font-bold border-2 border-slate-800 text-xs z-0">
                    +{students.length - 5}
                  </div>
                )}
              </div>
            </div>
          )}
        </GlassCard>

        {/* Modals (Mantienen su lógica, el modal en sí usa su propio estilo interno) */}
        <ConfirmModal
          isOpen={showDeleteCourseModal}
          onClose={() => setShowDeleteCourseModal(false)}
          onConfirm={handleDeleteCourse}
          title="¿Estás seguro de eliminar el curso?"
          message={
            <>
              <div className="space-y-2 mb-4 text-slate-600">
                <p><strong>Curso:</strong> {course.name}</p>
                <p><strong>Periodo:</strong> {course.academicTerm}</p>
              </div>
              <p className="font-bold text-red-600">Esta acción es IRREVERSIBLE y eliminará:</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-600">
                <li>• Todas las categorías y archivos</li>
                <li>• Inscripciones de estudiantes</li>
              </ul>
            </>
          }
          confirmText="Eliminar Curso"
          cancelText="Cancelar"
          type="danger"
          requireInput={true}
          inputPlaceholder='Escribe "CONFIRMAR"'
          expectedInput="CONFIRMAR"
        />

        {categoryToDelete && (
          <ConfirmModal
            isOpen={showDeleteCategoryModal}
            onClose={() => { setShowDeleteCategoryModal(false); setCategoryToDelete(null); }}
            onConfirm={confirmDeleteCategory}
            title="¿Eliminar categoría?"
            message={
              <p className="text-slate-600">Se eliminarán todos los archivos dentro de <strong>"{categoryToDelete.name}"</strong>.</p>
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

        <UploadFilesModal
          isOpen={showUploadModal}
          onClose={() => setShowUploadModal(false)}
          categories={categories}
          courseId={courseId}
          onUploadSuccess={handleUploadSuccess}
        />
        
        <StudentsModal
          isOpen={showStudentsModal}
          onClose={() => setShowStudentsModal(false)}
          students={students}
          courseName={course.name}
        />
      </div>
    </Layout>
  );
};

export default CourseDetail;