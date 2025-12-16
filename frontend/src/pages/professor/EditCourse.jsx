import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import ConfirmModal from '../../components/common/ConfirmModal';
import Toast from '../../components/common/Toast';
import AddStudentModal from '../../components/professor/AddStudentModal';
import { 
  ArrowLeft, 
  Save, 
  Trash2, 
  Users, 
  Copy, 
  RefreshCw,
  Archive,
  AlertTriangle,
  UserPlus,
  Settings,
  Key,
  FileText,
  CheckCircle,
  XCircle
} from 'lucide-react';
import courseService from '../../services/courseService';

const EditCourse = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [course, setCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [searchStudent, setSearchStudent] = useState('');

  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showRegenerateModal, setShowRegenerateModal] = useState(false);
  const [showDeleteStudentModal, setShowDeleteStudentModal] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    academicTerm: '',
    isActive: true
  });

  useEffect(() => {
    loadCourseData();
  }, [courseId]);

  const handleStudentAdded = (studentName) => {
    setToast({
      isOpen: true,
      message: `✅ ${studentName} agregado exitosamente`,
      type: 'success'
    });
    loadCourseData();
  };

  const loadCourseData = async () => {
    try {
      setLoading(true);
      
      const courseResponse = await courseService.getCourseById(courseId);
      if (courseResponse.success) {
        const courseData = courseResponse.data.course || courseResponse.data;
        setCourse(courseData);
        setFormData({
          name: courseData.name,
          description: courseData.description || '',
          academicTerm: courseData.academicTerm,
          isActive: courseData.isActive
        });
      }

      const studentsResponse = await courseService.getCourseStudents(courseId);
      if (studentsResponse.success) {
        setStudents(studentsResponse.data?.students || []);
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
      setToast({ isOpen: true, message: '❌ Error al cargar datos', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.academicTerm.trim()) {
      setToast({
        isOpen: true,
        message: '⚠️ El nombre y periodo académico son obligatorios',
        type: 'warning'
      });
      return;
    }
  
    try {
      setSaving(true);
      const response = await courseService.updateCourse(courseId, formData);
      
      if (response.success) {
        setToast({
          isOpen: true,
          message: '✅ Curso actualizado exitosamente',
          type: 'success'
        });
        setTimeout(() => {
          navigate(`/professor/courses/${courseId}`);
        }, 1500);
      }
    } catch (error) {
      console.error('Error actualizando curso:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al actualizar el curso',
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStudent = async (studentId, studentName) => {
    setStudentToDelete({ id: studentId, name: studentName });
    setShowDeleteStudentModal(true);
  };
  
  const confirmDeleteStudent = async () => {
    try {
      const response = await courseService.removeStudentFromCourse(
        courseId, 
        studentToDelete.id
      );
      
      if (response.success) {
        setShowDeleteStudentModal(false);
        setToast({
          isOpen: true,
          message: `✅ ${studentToDelete.name} eliminado del curso`,
          type: 'success'
        });
        loadCourseData();
      }
    } catch (error) {
      console.error('Error eliminando estudiante:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al eliminar estudiante',
        type: 'error'
      });
    }
  };

  const copyAccessCode = () => {
    navigator.clipboard.writeText(course.accessCode);
    setToast({
      isOpen: true,
      message: '✅ Código copiado al portapapeles',
      type: 'success'
    });
  };

  const regenerateAccessCode = async () => {
    try {
      const response = await courseService.regenerateAccessCode(courseId);
      
      if (response.success) {
        setShowRegenerateModal(false);
        setToast({
          isOpen: true,
          message: `✅ Código regenerado exitosamente`,
          type: 'success'
        });
        loadCourseData();
      }
    } catch (error) {
      console.error('Error regenerando código:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al regenerar código',
        type: 'error'
      });
    }
  };

  const handleArchiveCourse = async () => {
    try {
      const response = await courseService.updateCourse(courseId, {
        ...formData,
        isActive: false
      });
      
      if (response.success) {
        setShowArchiveModal(false);
        setToast({
          isOpen: true,
          message: '✅ Curso archivado exitosamente',
          type: 'success'
        });
        setTimeout(() => {
          navigate('/professor/dashboard');
        }, 1500);
      }
    } catch (error) {
      console.error('Error archivando curso:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al archivar el curso',
        type: 'error'
      });
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
    student.email.toLowerCase().includes(searchStudent.toLowerCase())
  );

  // --- COMPONENTES DE ESTILO CYBERPUNK ---
  const GlassCard = ({ children, className = "" }) => (
    <div className={`bg-slate-900/60 backdrop-blur-md border border-white/10 rounded-xl p-6 shadow-xl ${className}`}>
      {children}
    </div>
  );

  const DarkInput = ({ label, ...props }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300">{label}</label>
      <input
        className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white placeholder-slate-600 transition-all outline-none"
        {...props}
      />
    </div>
  );

  if (loading) return <Loading message="Cargando configuración..." />;
  if (!course) return <Layout><div className="text-center text-white py-12">Curso no encontrado</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(`/professor/courses/${courseId}`)}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors group"
            >
              <ArrowLeft className="w-6 h-6 text-slate-400 group-hover:text-white" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                <Settings className="w-8 h-8 text-cyan-500" />
                Configuración
              </h1>
              <p className="text-cyan-200/70 mt-1">{course.name}</p>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => setShowArchiveModal(true)}
            className="flex items-center space-x-2 border-slate-600 text-slate-300 hover:bg-white/5 hover:text-white"
          >
            <Archive className="w-4 h-4" />
            <span>Archivar Curso</span>
          </Button>
        </div>

        {/* Custom Tabs */}
        <div className="flex space-x-2 bg-slate-900/40 p-1 rounded-xl border border-white/5">
          {[
            { id: 'general', label: 'General', icon: FileText },
            { id: 'students', label: `Estudiantes (${students.length})`, icon: Users },
            { id: 'access', label: 'Código de Acceso', icon: Key }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center space-x-2 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB: GENERAL */}
        {activeTab === 'general' && (
          <GlassCard className="animate-fade-in-up">
            <h3 className="text-xl font-bold text-white mb-6 border-l-4 border-cyan-500 pl-3">Información del Curso</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <DarkInput
                label="Nombre del Curso"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ej: Electrónica Básica"
                required
              />

              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Descripción</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Descripción detallada del curso..."
                  rows="4"
                  className="w-full px-4 py-3 bg-black/20 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white placeholder-slate-600 transition-all outline-none resize-none"
                />
              </div>

              <DarkInput
                label="Periodo Académico"
                type="text"
                value={formData.academicTerm}
                onChange={(e) => setFormData({ ...formData, academicTerm: e.target.value })}
                placeholder="Ej: 2024-1"
                required
              />

              {/* Toggle de Estado */}
              <div className={`flex items-center space-x-4 p-4 rounded-xl border transition-colors ${formData.isActive ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                <div className="relative inline-block w-12 mr-2 align-middle select-none transition duration-200 ease-in">
                  <input
                    type="checkbox"
                    name="isActive"
                    id="isActive"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer transition-transform duration-300"
                    style={{ transform: formData.isActive ? 'translateX(100%)' : 'translateX(0)', borderColor: formData.isActive ? '#10b981' : '#64748b' }}
                  />
                  <label htmlFor="isActive" className={`toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${formData.isActive ? 'bg-emerald-500' : 'bg-slate-600'}`}></label>
                </div>
                <div>
                  <label htmlFor="isActive" className="text-white font-bold block cursor-pointer">
                    {formData.isActive ? 'Curso Activo' : 'Curso Inactivo'}
                  </label>
                  <p className="text-xs text-slate-300">
                    {formData.isActive 
                      ? 'Los estudiantes pueden acceder al contenido.' 
                      : 'El curso está oculto para los estudiantes.'}
                  </p>
                </div>
              </div>

              <div className="flex space-x-3 pt-4 border-t border-white/10">
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 border-none text-white shadow-lg"
                >
                  <Save className="w-5 h-5" />
                  <span>{saving ? 'Guardando...' : 'Guardar Cambios'}</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/professor/courses/${courseId}`)}
                  className="flex-1 border-slate-600 text-slate-300 hover:bg-white/5 hover:text-white"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </GlassCard>
        )}

        {/* TAB: ESTUDIANTES */}
        {activeTab === 'students' && (
          <GlassCard className="animate-fade-in-up">
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h3 className="text-xl font-bold text-white border-l-4 border-cyan-500 pl-3">
                  Gestión de Estudiantes
                </h3>
                
                <div className="flex items-center space-x-3">
                  <Button
                    variant="primary"
                    onClick={() => setShowAddStudentModal(true)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white border-none flex items-center space-x-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Agregar</span>
                  </Button>
                </div>
              </div>

              {/* Buscador */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="🔍 Buscar por nombre o email..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="w-full px-4 py-3 pl-10 bg-black/30 border border-white/10 rounded-lg focus:ring-2 focus:ring-cyan-500/50 text-white placeholder-slate-500 outline-none"
                />
              </div>

              {/* Lista */}
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12 bg-white/5 rounded-xl border border-white/5 border-dashed">
                  <Users className="w-12 h-12 text-slate-500 mx-auto mb-3" />
                  <p className="text-slate-300 font-medium">
                    {searchStudent ? 'No se encontraron coincidencias' : 'Aún no hay estudiantes inscritos'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredStudents.map((student, index) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-4 bg-slate-800/40 hover:bg-slate-800 rounded-xl border border-white/5 transition-all group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-cyan-900/50 text-cyan-400 border border-cyan-500/30 rounded-full flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </div>
                        <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-800 rounded-full flex items-center justify-center text-white border border-white/10">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-cyan-300 transition-colors">{student.name}</p>
                          <p className="text-sm text-slate-400">{student.email}</p>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleDeleteStudent(student.id, student.name)}
                        className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 transition-all p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlassCard>
        )}

        {/* TAB: CÓDIGO DE ACCESO */}
        {activeTab === 'access' && (
          <GlassCard className="animate-fade-in-up">
            <div className="space-y-8">
              <h3 className="text-xl font-bold text-white border-l-4 border-cyan-500 pl-3">Credenciales de Acceso</h3>
              
              {/* Código actual estilo Terminal */}
              <div className="bg-black/40 border border-cyan-500/30 rounded-xl p-8 relative overflow-hidden group">
                <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50"></div>
                
                <div className="flex flex-col md:flex-row items-center justify-between relative z-10 gap-4">
                  <div>
                    <span className="text-xs text-cyan-500 font-mono tracking-widest uppercase mb-1 block">Access Code :: Active</span>
                    <div className="text-4xl md:text-5xl font-mono font-bold text-white tracking-widest drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]">
                      {course.accessCode}
                    </div>
                  </div>
                  <Button
                    onClick={copyAccessCode}
                    className="flex items-center space-x-2 bg-cyan-900/30 hover:bg-cyan-500 hover:text-white text-cyan-400 border border-cyan-500/30 transition-all"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copiar</span>
                  </Button>
                </div>
              </div>

              {/* Zona de Regeneración */}
              <div className="bg-yellow-900/10 border border-yellow-500/20 rounded-xl p-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-yellow-500/10 p-2 rounded-lg">
                    <AlertTriangle className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-yellow-500 mb-2">
                      Zona de Peligro: Regenerar Código
                    </h4>
                    <p className="text-sm text-yellow-200/70 mb-4">
                      Esta acción invalidará el código actual. Los estudiantes que intenten inscribirse con el código viejo serán rechazados.
                      <br />
                      <span className="text-white mt-1 block font-medium">Los estudiantes ya inscritos NO se verán afectados.</span>
                    </p>
                    <Button
                      onClick={() => setShowRegenerateModal(true)}
                      className="flex items-center space-x-2 bg-yellow-500/10 hover:bg-yellow-500 text-yellow-500 hover:text-black border border-yellow-500/50 transition-all"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Regenerar Nueva Llave</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </GlassCard>
        )}
      </div>

      {/* Modals - Se renderizan con sus estilos internos, pero el layout general oscuro ayuda */}
      <ConfirmModal
        isOpen={showArchiveModal}
        onClose={() => setShowArchiveModal(false)}
        onConfirm={handleArchiveCourse}
        title="¿Archivar el curso?"
        message={
          <div className="text-slate-600">
            <p className="font-medium text-black">Curso: {course?.name}</p>
            <p className="mt-2">El curso se ocultará y los estudiantes perderán el acceso.</p>
          </div>
        }
        confirmText="Archivar"
        cancelText="Cancelar"
        type="warning"
      />

      <AddStudentModal
        isOpen={showAddStudentModal}
        onClose={() => setShowAddStudentModal(false)}
        courseId={courseId}
        onStudentAdded={handleStudentAdded}
      />

      <ConfirmModal
        isOpen={showRegenerateModal}
        onClose={() => setShowRegenerateModal(false)}
        onConfirm={regenerateAccessCode}
        title="¿Regenerar código?"
        message="El código actual dejará de funcionar inmediatamente."
        confirmText="Regenerar"
        cancelText="Cancelar"
        type="warning"
      />

      {studentToDelete && (
        <ConfirmModal
          isOpen={showDeleteStudentModal}
          onClose={() => {
            setShowDeleteStudentModal(false);
            setStudentToDelete(null);
          }}
          onConfirm={confirmDeleteStudent}
          title="¿Eliminar estudiante?"
          message={`¿Estás seguro de eliminar a ${studentToDelete.name}?`}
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
    </Layout>
  );
};

export default EditCourse;