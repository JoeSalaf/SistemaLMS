import { Link as LinkIcon, FileText } from 'lucide-react';

const CategoryCard = ({ category, onClick }) => {
  const filesCount = category.filesCount || 0;
  const linksCount = category.linksCount || 0;

  return (
    <div
      onClick={onClick}
      className="group relative p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition-all duration-200 cursor-pointer"
    >
      {/* Borde izquierdo con color de la categoría */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all group-hover:w-2"
        style={{ backgroundColor: category.color || '#3B82F6' }}
      />

      {/* Contenido */}
      <div className="flex items-start space-x-4">
        {/* Icono */}
        <div
          className="flex-shrink-0 p-4 rounded-xl transition-transform group-hover:scale-110"
          style={{
            backgroundColor: (category.color || '#3B82F6') + '20',
            border: `2px solid ${(category.color || '#3B82F6')}40`
          }}
        >
          <span className="text-3xl">{category.icon || '📁'}</span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          {/* Nombre */}
          <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors truncate">
            {category.name}
          </h3>

          {/* Contadores */}
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            {/* Archivos */}
            <div className="flex items-center space-x-1">
              <FileText className="w-4 h-4" />
              <span className="font-medium">
                {filesCount} {filesCount === 1 ? 'archivo' : 'archivos'}
              </span>
            </div>

            {/* Enlaces */}
            <div className="flex items-center space-x-1">
              <LinkIcon className="w-4 h-4" />
              <span className="font-medium">
                {linksCount} {linksCount === 1 ? 'enlace' : 'enlaces'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;
