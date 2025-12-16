import { useState, useEffect } from 'react';
import { Search, UserPlus, X, Loader } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import courseService from '../../services/courseService';

const AddStudentModal = ({ isOpen, onClose, courseId, onStudentAdded }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(null);

  useEffect(() => {
    if (isOpen && searchTerm.length >= 2) {
      searchStudents();
    } else {
      setStudents([]);
    }
  }, [searchTerm, isOpen]);

  const searchStudents = async () => {
    try {
      setLoading(true);
      const response = await courseService.searchStudentsToAdd(courseId, searchTerm);
      if (response.success) {
        setStudents(response.data);
      }
    } catch (error) {
      console.error('Error buscando estudiantes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (studentId, studentName) => {
    try {
      setAdding(studentId);
      const response = await courseService.addStudentToCourse(courseId, studentId);
      
      if (response.success) {
        onStudentAdded(studentName);
        // Remover de la lista
        setStudents(students.filter(s => s.id !== studentId));
      }
    } catch (error) {
      console.error('Error agregando estudiante:', error);
      alert('❌ Error al agregar estudiante: ' + (error.response?.data?.message || error.message));
    } finally {
      setAdding(null);
    }
  };

  const handleClose = () => {
    setSearchTerm('');
    setStudents([]);
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={handleClose} 
      title="Agregar Estudiante al Curso"
      size="medium"
    >
      <div className="space-y-4">
        {/* Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            💡 Busca estudiantes registrados en la plataforma por nombre o email para agregarlos directamente al curso.
          </p>
        </div>

        {/* Buscador */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            autoFocus
          />
        </div>

        {/* Indicador de búsqueda mínima */}
        {searchTerm.length > 0 && searchTerm.length < 2 && (
          <p className="text-sm text-gray-500 text-center py-4">
            Escribe al menos 2 caracteres para buscar...
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          </div>
        )}

        {/* Resultados */}
        {!loading && searchTerm.length >= 2 && (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {students.length === 0 ? (
              <div className="text-center py-12">
                <Search className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">No se encontraron estudiantes</p>
                <p className="text-sm text-gray-500 mt-1">
                  Intenta con otro término de búsqueda
                </p>
              </div>
            ) : (
              students.map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-bold">
                        {student.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{student.name}</p>
                      <p className="text-sm text-gray-600">{student.email}</p>
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => handleAddStudent(student.id, student.name)}
                    disabled={adding === student.id}
                    className="flex items-center space-x-2"
                  >
                    {adding === student.id ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span>Agregando...</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        <span>Agregar</span>
                      </>
                    )}
                  </Button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AddStudentModal;