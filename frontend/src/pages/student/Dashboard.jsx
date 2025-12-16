import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Toast from '../../components/common/Toast';
import { BookOpen, FileText, Link as LinkIcon, Calendar, AlertCircle, TrendingUp, Layers } from 'lucide-react';
import courseService from '../../services/courseService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });

  useEffect(() => {
    loadStudentCourses();
  }, []);

  const loadStudentCourses = async () => {
    try {
      setLoading(true);
      const response = await courseService.getStudentEnrollments();
      
      if (response.success && response.data.enrollments) {
        const enrolledCourses = response.data.enrollments.map(enrollment => ({
          id: enrollment.course.id,
          name: enrollment.course.name,
          term: enrollment.course.academicTerm,
          professor: `Prof. ${enrollment.course.professor?.name || 'Desconocido'}`,
          description: enrollment.course.description,
          materials: enrollment.course._count?.files || 0,
          links: enrollment.course._count?.externalLinks || 0,
        }));
        setCourses(enrolledCourses);
      } else {
        setCourses([]);
      }
    } catch (err) {
      console.error('Error cargando cursos:', err);
      setError('Error al cargar los cursos');
      setToast({
        isOpen: true,
        message: '❌ Error al cargar los cursos',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };
  
  const totalMateriales = courses.reduce((sum, course) => sum + (course.materials || 0), 0);

  // --- Componente de Estado de Carga Estilizado ---
  if (loading) {
    return (
      <Layout>
        <div className="space-y-6 p-4 md:p-8 bg-slate-900/80 rounded-lg backdrop-blur-md border border-white/10 min-h-screen">
          <h1 className="text-3xl font-extrabold text-white">Mis Cursos</h1>
          <div className="flex flex-col items-center justify-center min-h-[400px] text-cyan-400 animate-pulse">
            <BookOpen className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">Sincronizando datos del estudiante...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8 p-4 md:p-8 bg-slate-900/80 rounded-lg backdrop-blur-md border border-white/10 min-h-screen">
        
        {/* Header con estilo Cyberpunk */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold text-white tracking-tight drop-shadow-lg">
              Panel de <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Estudiante</span>
            </h1>
            <p className="text-lg text-cyan-300/70 mt-1">
              Accede a tus recursos académicos y materiales
            </p>
          </div>
          <button
            onClick={() => navigate('/student/enroll')}
            className="group relative px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-all duration-300 font-bold flex items-center space-x-2 shadow-lg shadow-cyan-500/30 border border-cyan-400/50 hover:shadow-cyan-500/50 overflow-hidden"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
            <BookOpen className="w-5 h-5 relative z-10" />
            <span className="relative z-10">Inscribirse a Curso</span>
          </button>
        </div>
  
        {/* Stats Cards - Diseño Tech Glass */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Cursos Inscritos (Cyan) */}
          <div className="bg-slate-800/50 border border-cyan-500/30 rounded-xl p-5 shadow-xl hover:shadow-cyan-500/20 transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-cyan-200/70 font-medium uppercase tracking-wider">Cursos Activos</p>
                <p className="text-3xl font-bold text-white mt-1 drop-shadow-md group-hover:text-cyan-400 transition-colors">
                  {courses.length}
                </p>
              </div>
              <div className="bg-cyan-500/10 p-3 rounded-lg border border-cyan-500/20 group-hover:bg-cyan-500/20 transition-colors">
                <BookOpen className="w-8 h-8 text-cyan-400 drop-shadow-lg" />
              </div>
            </div>
          </div>

          {/* Card 2: Total Materiales (Verde/Esmeralda) */}
          <div className="bg-slate-800/50 border border-emerald-500/30 rounded-xl p-5 shadow-xl hover:shadow-emerald-500/20 transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-200/70 font-medium uppercase tracking-wider">Recursos Totales</p>
                <p className="text-3xl font-bold text-white mt-1 drop-shadow-md group-hover:text-emerald-400 transition-colors">
                  {totalMateriales}
                </p>
              </div>
              <div className="bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors">
                <FileText className="w-8 h-8 text-emerald-400 drop-shadow-lg" />
              </div>
            </div>
          </div>

          {/* Card 3: Inscripciones/Estado (Violeta) */}
          <div className="bg-slate-800/50 border border-purple-500/30 rounded-xl p-5 shadow-xl hover:shadow-purple-500/20 transition-all duration-300 group">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-200/70 font-medium uppercase tracking-wider">Estado Académico</p>
                <p className="text-sm font-bold text-white mt-2 flex items-center">
                   <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                   Activo
                </p>
              </div>
              <div className="bg-purple-500/10 p-3 rounded-lg border border-purple-500/20 group-hover:bg-purple-500/20 transition-colors">
                <TrendingUp className="w-8 h-8 text-purple-400 drop-shadow-lg" />
              </div>
            </div>
          </div>
        </div>

        <hr className="border-white/10 my-6" />

        {/* Sección de Lista de Cursos */}
        {courses.length === 0 ? (
          <div className="bg-slate-900/50 border border-yellow-500/30 rounded-xl p-12 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-yellow-500/5 pointer-events-none"></div>
            <div className="inline-block p-4 rounded-full bg-yellow-500/10 mb-4 border border-yellow-500/20">
              <AlertCircle className="w-12 h-12 text-yellow-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No estás inscrito en ningún curso</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              Solicita el código de acceso a tu profesor para comenzar. Usa el botón "Inscribirse a Curso" arriba.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                onClick={() => navigate(`/student/courses/${course.id}`)}
                className="group relative bg-slate-900/40 border border-white/10 rounded-xl overflow-hidden hover:border-cyan-400/50 transition-all duration-300 cursor-pointer shadow-lg hover:shadow-cyan-500/20 hover:-translate-y-1"
              >
                {/* Header de la Tarjeta */}
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="p-3 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 shadow-lg shadow-cyan-500/20 text-white">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-slate-300">
                      {course.term}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-white line-clamp-1 group-hover:text-cyan-400 transition-colors">
                      {course.name}
                    </h3>
                    <p className="text-sm text-cyan-200/60 mt-1 font-medium">
                      {course.professor}
                    </p>
                  </div>

                  {/* Descripción opcional cortada */}
                  {course.description && (
                     <p className="text-xs text-slate-500 line-clamp-2">
                        {course.description}
                     </p>
                  )}
                </div>

                {/* Footer de la Tarjeta (Materiales) */}
                <div className="px-6 py-4 bg-slate-950/30 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1.5 text-slate-400 group-hover:text-emerald-400 transition-colors">
                       <FileText className="w-4 h-4" />
                       <span className="text-xs font-medium">{course.materials} Archivos</span>
                    </div>
                    
                    {course.links > 0 && (
                      <div className="flex items-center space-x-1.5 text-slate-400 group-hover:text-blue-400 transition-colors">
                        <LinkIcon className="w-4 h-4" />
                        <span className="text-xs font-medium">{course.links} Enlaces</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Flecha indicadora */}
                  <div className="text-slate-600 group-hover:text-cyan-400 transform group-hover:translate-x-1 transition-all">
                     <Layers className="w-4 h-4" />
                  </div>
                </div>

                {/* Borde brillante al hacer hover (Glow effect) */}
                <div className="absolute inset-0 border-2 border-cyan-400/0 rounded-xl group-hover:border-cyan-400/30 pointer-events-none transition-all duration-300"></div>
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

export default Dashboard;