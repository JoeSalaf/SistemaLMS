import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

// --- Páginas de Autenticación y Comunes ---
import Login from './pages/auth/Login';
import Profile from './pages/auth/Profile'; // ✅ Ruta correcta (compartida)

// --- Páginas de Profesor ---
import ProfessorDashboard from './pages/professor/Dashboard';
import CourseDetail from './pages/professor/CourseDetail';
import CreateCourse from './pages/professor/CreateCourse';
import EditCourse from './pages/professor/EditCourse';
import CreateCategory from './pages/professor/CreateCategory';
import CategoryView from './pages/professor/CategoryView';

// --- Páginas de Estudiante ---
import StudentDashboard from './pages/student/Dashboard';
import StudentCourseDetail from './pages/student/StudentCourseDetail';
import EnrollCourse from './pages/student/EnrollCourse';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Ruta por defecto y Login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          
          
          
          <Route 
            path="/professor/dashboard" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <ProfessorDashboard />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/professor/profile" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <Profile /> {/* ✅ Reutilizamos el componente */}
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/professor/courses/create" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <CreateCourse />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/professor/courses/:courseId/edit" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <EditCourse />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/professor/courses/:courseId/categories/create" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <CreateCategory />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/professor/courses/:courseId" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <CourseDetail />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/professor/courses/:courseId/categories/:categoryId" 
            element={
              <ProtectedRoute requiredRole="PROFESSOR">
                <CategoryView />
              </ProtectedRoute>
            } 
          />

          {/* =======================================================
              RUTAS ESTUDIANTE
             ======================================================= */}
          
          <Route 
            path="/student/dashboard" 
            element={
              <ProtectedRoute requiredRole="STUDENT">
                <StudentDashboard />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/student/profile" 
            element={
              <ProtectedRoute requiredRole="STUDENT">
                <Profile /> {/* ✅ Reutilizamos el componente */}
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/student/enroll" 
            element={
              <ProtectedRoute requiredRole="STUDENT">
                <EnrollCourse />
              </ProtectedRoute>
            } 
          />

          <Route 
            path="/student/courses/:courseId" 
            element={
              <ProtectedRoute requiredRole="STUDENT">
                <StudentCourseDetail />
              </ProtectedRoute>
            } 
          />

          {/* Ruta comodín para 404 (Opcional, redirige a login) */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;