import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { BookOpen, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

const Login = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const [loginData, setLoginData] = useState({
    email: '',
    password: ''
  });

  const [registerData, setRegisterData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await login(loginData.email, loginData.password);

      if (response.success) {
        const userRole = response.user.role;
        if (userRole === 'PROFESSOR') {
          navigate('/professor/dashboard');
        } else if (userRole === 'STUDENT') {
          navigate('/student/dashboard');
        }
      } else {
        setError(response.message || 'Error al iniciar sesión');
      }
    } catch (err) {
      setError('Error al iniciar sesión. Verifica tus credenciales.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (registerData.password !== registerData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    if (registerData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      setLoading(false);
      return;
    }

    try {
      const response = await register({
        name: registerData.name,
        email: registerData.email,
        password: registerData.password
      }, false);

      if (response.success) {
        navigate('/student/dashboard');
      } else {
        setError(response.message || 'Error al registrarse');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  // Clases reutilizables basadas en el estilo del CategoryView
  const inputClasses = "w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all shadow-inner";
  const labelClasses = "block text-sm font-medium text-cyan-300/80 mb-2";
  const iconClasses = "w-5 h-5 text-cyan-500/70";

  return (
    // Fondo principal oscuro
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Efectos de fondo ambiental (Glows) */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-cyan-500/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        
        {/* Logo y título */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-slate-900/50 p-4 rounded-2xl shadow-lg border border-cyan-500/30 shadow-cyan-500/20 backdrop-blur-sm">
              <BookOpen className="w-12 h-12 text-cyan-400 drop-shadow-md" />
            </div>
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight drop-shadow-lg">
            Sistema <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">LMS</span>
          </h1>
          <p className="text-slate-400 mt-2">
            {isRegisterMode ? 'Crea tu credencial de acceso' : 'Accede a la plataforma'}
          </p>
        </div>

        {/* Card principal estilo "Tech Glass" */}
        <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl p-8 relative">
            {/* Borde brillante sutil en la parte superior */}
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent opacity-50" />

          {/* Tabs / Switcher */}
          <div className="flex mb-8 bg-slate-950/50 rounded-lg p-1 border border-white/5">
            <button
              onClick={() => {
                setIsRegisterMode(false);
                setError('');
              }}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-300 ${
                !isRegisterMode
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => {
                setIsRegisterMode(true);
                setError('');
              }}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-300 ${
                isRegisterMode
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
            >
              Registrarse
            </button>
          </div>

          {/* Formulario de Login */}
          {!isRegisterMode && (
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className={labelClasses}>Correo electrónico</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className={`${iconClasses} group-focus-within:text-cyan-400 transition-colors`} />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={loginData.email}
                    onChange={handleLoginChange}
                    placeholder="usuario@sistema.com"
                    className={inputClasses}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClasses}>Contraseña</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className={`${iconClasses} group-focus-within:text-cyan-400 transition-colors`} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={loginData.password}
                    onChange={handleLoginChange}
                    placeholder="••••••••"
                    className={`${inputClasses} pr-12`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-cyan-400 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center shadow-lg shadow-red-500/10">
                  <span className="mr-2">⚠️</span> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3.5 rounded-lg font-bold transition-all duration-300 shadow-lg shadow-cyan-500/30 border border-cyan-400/50 hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide text-sm"
              >
                {loading ? 'Accediendo...' : 'Iniciar Sesión'}
              </button>
            </form>
          )}

          {/* Formulario de Registro */}
          {isRegisterMode && (
            <form onSubmit={handleRegister} className="space-y-5">
              <div>
                <label className={labelClasses}>Nombre completo</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className={`${iconClasses} group-focus-within:text-cyan-400 transition-colors`} />
                  </div>
                  <input
                    type="text"
                    name="name"
                    value={registerData.name}
                    onChange={handleRegisterChange}
                    placeholder="Tu nombre"
                    className={inputClasses}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClasses}>Correo electrónico</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className={`${iconClasses} group-focus-within:text-cyan-400 transition-colors`} />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    placeholder="usuario@sistema.com"
                    className={inputClasses}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClasses}>Contraseña</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className={`${iconClasses} group-focus-within:text-cyan-400 transition-colors`} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    placeholder="••••••••"
                    className={`${inputClasses} pr-12`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-cyan-400 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelClasses}>Confirmar contraseña</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className={`${iconClasses} group-focus-within:text-cyan-400 transition-colors`} />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    value={registerData.confirmPassword}
                    onChange={handleRegisterChange}
                    placeholder="••••••••"
                    className={inputClasses}
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm flex items-center shadow-lg shadow-red-500/10">
                  <span className="mr-2">⚠️</span> {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3.5 rounded-lg font-bold transition-all duration-300 shadow-lg shadow-cyan-500/30 border border-cyan-400/50 hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide text-sm"
              >
                {loading ? 'Creando cuenta...' : 'Registrarse'}
              </button>

              <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <p className="text-xs text-green-400 font-medium flex items-center justify-center">
                  ✅ Inscripción habilitada tras el registro
                </p>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-8">
          © 2025 Sistema LMS Educativo
        </p>
      </div>
    </div>
  );
};

export default Login;