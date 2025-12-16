import fondoP from '../../assets/fondoP2.jpg';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 z-0">
        <img 
          src={fondoP} 
          alt="Fondo" 
          // CAMBIO CLAVE: Añadimos 'object-center'
          className="w-full h-full object-cover object-center"
        />
        {/* Overlay oscuro sobre la imagen */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>
      </div>

      <div className="relative z-10">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;