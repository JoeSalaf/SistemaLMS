import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, BookOpen } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // ✅ Función para navegar al perfil correcto según el rol
  const handleProfileClick = () => {
    if (user?.role === 'PROFESSOR') {
      navigate('/professor/profile');
    } else {
      navigate('/student/profile');
    }
  };

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-xl border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="bg-slate-800 p-2 rounded-lg border border-white/10">
              <BookOpen className="w-6 h-6 text-cyan-400" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-wide">
              Sistema LMS
            </h1>
          </div>

          {/* User Info */}
          <div className="flex items-center space-x-4">
            {/* Botón de perfil */}
            <button
              onClick={handleProfileClick} 
              className="flex items-center space-x-3 bg-white/5 border border-white/10 px-4 py-2 rounded-lg hover:bg-white/10 transition-all group"
            >
              <div className="bg-slate-800 p-1.5 rounded-full group-hover:bg-slate-700 transition-colors">
                <User className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-sm text-left">
                <p className="font-medium text-white">{user?.name}</p>
                <p className="text-cyan-200/70 text-xs">
                  {user?.role === 'PROFESSOR' ? 'Profesor' : 'Estudiante'}
                </p>
              </div>
            </button>

            {/* Botón de salir */}
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-sm text-white bg-red-500/80 hover:bg-red-600 rounded-lg transition-colors backdrop-blur-sm"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-medium">Salir</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;