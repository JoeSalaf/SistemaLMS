import { useState } from 'react';
import { X, Search, Users, Mail } from 'lucide-react';

const StudentsModal = ({ isOpen, onClose, students = [], courseName }) => {
  const [searchTerm, setSearchTerm] = useState('');

  if (!isOpen) return null;

  // Filtrar estudiantes según búsqueda
  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    // 1. Overlay oscuro (Fondo)
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity">
      
      {/* 2. Contenedor Modal estilo Glass */}
      <div className="relative w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-scale-in">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-6 border-b border-white/10 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="bg-cyan-500/10 p-2 rounded-lg border border-cyan-500/20">
                <Users className="w-5 h-5 text-cyan-400" />
              </span>
              Lista de Estudiantes
            </h2>
            <p className="text-cyan-200/60 text-sm mt-1 ml-1">
              Curso: <span className="text-white font-medium">{courseName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-hidden flex flex-col h-full space-y-4">
          
          {/* Buscador y Estadísticas */}
          <div className="space-y-4 shrink-0">
            {/* Input Buscador Oscuro */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                type="text"
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-black/30 border border-white/10 rounded-xl focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 text-white placeholder-slate-500 outline-none transition-all"
              />
            </div>

            {/* Barra de Estadísticas */}
            <div className="bg-slate-800/50 border border-white/5 rounded-lg p-3 flex items-center justify-between text-sm">
              <div className="flex items-center space-x-2 text-slate-300">
                <Users className="w-4 h-4 text-cyan-500" />
                <span>Total: <span className="font-bold text-white">{students.length}</span></span>
              </div>
              {searchTerm && (
                <span className="text-cyan-400">
                  Mostrando {filteredStudents.length} resultado(s)
                </span>
              )}
            </div>
          </div>

          {/* Lista de estudiantes (Scrollable) */}
          <div className="overflow-y-auto pr-2 space-y-3 custom-scrollbar">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-slate-700 rounded-xl bg-white/5">
                <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">
                  {searchTerm ? 'No se encontraron estudiantes' : 'Aún no hay estudiantes inscritos'}
                </p>
                <p className="text-sm text-slate-600 mt-2">
                  {searchTerm ? 'Intenta con otro término' : 'Comparte el código de acceso'}
                </p>
              </div>
            ) : (
              filteredStudents.map((student, index) => (
                <div
                  key={student.id || index}
                  className="flex items-center justify-between p-4 bg-slate-800/40 hover:bg-slate-800 border border-white/5 hover:border-cyan-500/30 rounded-xl transition-all group"
                >
                  <div className="flex items-center space-x-4">
                    {/* Número */}
                    <div className="flex-shrink-0 w-8 h-8 bg-slate-700 text-cyan-400 border border-white/10 rounded-full flex items-center justify-center font-bold text-xs">
                      {index + 1}
                    </div>
                    
                    {/* Avatar con Gradiente */}
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center text-white font-bold shadow-lg border border-white/10 group-hover:scale-105 transition-transform">
                      {student.name.charAt(0).toUpperCase()}
                    </div>

                    {/* Info */}
                    <div>
                      <p className="font-bold text-white group-hover:text-cyan-300 transition-colors">
                        {student.name}
                      </p>
                      <div className="flex items-center space-x-2 text-sm text-slate-400 mt-0.5">
                        <Mail className="w-3 h-3" />
                        <span>{student.email}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-white/10 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-white/10 font-medium hover:border-white/30"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentsModal;