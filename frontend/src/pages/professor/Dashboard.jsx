import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card'; // Asumo que este componente acepta className
import Button from '../../components/common/Button';
import Loading from '../../components/common/Loading';
import Toast from '../../components/common/Toast';
import { BookOpen, Users, FileText, Plus, Calendar, Copy, CheckCircle } from 'lucide-react';
import courseService from '../../services/courseService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);
  const [toast, setToast] = useState({ isOpen: false, message: '', type: 'success' });
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalMaterials: 0
  });

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const response = await courseService.getMyCourses();
      
      if (response.success) {
        const coursesData = response.data;
        setCourses(coursesData);

        const totalStudents = coursesData.reduce((sum, course) => 
          sum + (course._count?.enrollments || 0), 0
        );
        const totalMaterials = coursesData.reduce((sum, course) => 
          sum + (course._count?.categories || 0), 0
        );

        setStats({
          totalCourses: coursesData.length,
          totalStudents: totalStudents,
          totalMaterials: totalMaterials
        });
      }
    } catch (error) {
      console.error('Error al cargar cursos:', error);
      setToast({
        isOpen: true,
        message: '❌ Error al cargar los cursos',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setToast({
      isOpen: true,
      message: '✅ Código copiado',
      type: 'success'
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (loading) {
    return <Loading message="Cargando sistema..." />;
  }

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-4xl font-bold text-white tracking-tight drop-shadow-md">
              Dashboard
            </h1>
            <p className="text-cyan-100/70 mt-2 text-lg font-light">
              Panel de control y métricas
            </p>
          </div>
          <Button 
            variant="primary" 
            onClick={() => navigate('/professor/courses/create')}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border-none shadow-lg shadow-cyan-900/50 transition-all duration-300 flex items-center space-x-2 px-6 py-3 rounded-xl"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold">Nuevo Curso</span>
          </Button>
        </div>

        {/* Stats Cards */}
        {/* Nota: Usamos bg-slate-800/60 para dar transparencia oscura */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Cursos (Cian) */}
          <div className="bg-slate-900/60 backdrop-blur-md rounded-xl border border-white/10 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl -mr-10 -mt-10 transition-all group-hover:bg-cyan-500/20"></div>
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-sm text-cyan-200/70 font-medium uppercase tracking-wider">Total Cursos</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.totalCourses}</p>
              </div>
              <div className="bg-cyan-500/20 p-3 rounded-lg border border-cyan-500/30">
                <BookOpen className="w-8 h-8 text-cyan-400" />
              </div>
            </div>
            <div className="mt-4 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-500 w-full rounded-full opacity-80"></div>
            </div>
          </div>

          {/* Card 2: Estudiantes (Esmeralda) */}
          <div className="bg-slate-900/60 backdrop-blur-md rounded-xl border border-white/10 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl -mr-10 -mt-10 transition-all group-hover:bg-emerald-500/20"></div>
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-sm text-emerald-200/70 font-medium uppercase tracking-wider">Estudiantes</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.totalStudents}</p>
              </div>
              <div className="bg-emerald-500/20 p-3 rounded-lg border border-emerald-500/30">
                <Users className="w-8 h-8 text-emerald-400" />
              </div>
            </div>
            <div className="mt-4 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 w-full rounded-full opacity-80"></div>
            </div>
          </div>

          {/* Card 3: Categorías (Violeta) */}
          <div className="bg-slate-900/60 backdrop-blur-md rounded-xl border border-white/10 p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-violet-500/10 rounded-full blur-xl -mr-10 -mt-10 transition-all group-hover:bg-violet-500/20"></div>
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-sm text-violet-200/70 font-medium uppercase tracking-wider">Materiales</p>
                <p className="text-4xl font-bold text-white mt-2">{stats.totalMaterials}</p>
              </div>
              <div className="bg-violet-500/20 p-3 rounded-lg border border-violet-500/30">
                <FileText className="w-8 h-8 text-violet-400" />
              </div>
            </div>
            <div className="mt-4 h-1 w-full bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-violet-500 w-full rounded-full opacity-80"></div>
            </div>
          </div>
        </div>

        {/* Sección de Cursos */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
             <span className="w-2 h-8 bg-cyan-500 rounded-full"></span>
             Mis Cursos Activos
          </h2>
          
          {courses.length === 0 ? (
            <div className="bg-slate-900/50 backdrop-blur border border-white/10 rounded-2xl p-12 text-center">
              <div className="bg-slate-800 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <BookOpen className="w-10 h-10 text-slate-500" />
              </div>
              <p className="text-slate-400 text-lg mb-6">No tienes cursos creados en el sistema</p>
              <Button 
                variant="primary"
                onClick={() => navigate('/professor/courses/create')}
                className="bg-cyan-600 hover:bg-cyan-500 text-white"
              >
                Inicializar Primer Curso
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                // CARD INDIVIDUAL DEL CURSO
                <div 
                  key={course.id}
                  onClick={() => navigate(`/professor/courses/${course.id}`)}
                  className="bg-slate-900/70 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden cursor-pointer hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-900/20 hover:-translate-y-1 transition-all duration-300 group"
                >
                  {/* Barra superior de color según estado */}
                  <div className={`h-1 w-full ${course.isActive ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-slate-600'}`}></div>
                  
                  <div className="p-5 space-y-4">
                    {/* Header del curso */}
                    <div className="flex items-start justify-between">
                      <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-3 rounded-lg border border-white/5 shadow-inner">
                        <BookOpen className="w-6 h-6 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                      </div>
                      
                      {/* Badge de Estado */}
                      <div className={`px-2.5 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 ${
                        course.isActive 
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                          : 'bg-slate-700/50 border-slate-600 text-slate-400'
                      }`}>
                        {course.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3" /> Activo
                          </>
                        ) : (
                          <>
                            <span className="w-2 h-2 rounded-full bg-slate-500"></span> Inactivo
                          </>
                        )}
                      </div>
                    </div>
                    
                    {/* Título y Periodo */}
                    <div>
                      <h3 className="text-xl font-bold text-white line-clamp-1 group-hover:text-cyan-300 transition-colors" title={course.name}>
                        {course.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        <p className="text-sm text-slate-300">{course.academicTerm}</p>
                      </div>
                    </div>

                    {/* Código de acceso estilo TERMINAL */}
                    <div className="bg-black/40 rounded-lg p-3 border border-white/5 relative group/code">
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">Access Key</p>
                      <div 
                        className="flex items-center justify-between cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyCode(course.accessCode);
                        }}
                      >
                        <code className="text-sm font-mono font-bold text-cyan-400 tracking-widest">
                          {course.accessCode}
                        </code>
                        <div className="p-1 rounded hover:bg-white/10 transition-colors">
                          {copiedCode === course.accessCode ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4 text-slate-500 group-hover/code:text-white transition-colors" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer Stats */}
                    <div className="flex items-center justify-between pt-4 border-t border-white/5">
                      <div className="flex items-center space-x-2 text-slate-400">
                        <Users className="w-4 h-4" />
                        <span className="text-sm font-medium">{course._count?.enrollments || 0}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-slate-400">
                        <FileText className="w-4 h-4" />
                        <span className="text-sm font-medium">{course._count?.categories || 0} temas</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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

export default Dashboard;