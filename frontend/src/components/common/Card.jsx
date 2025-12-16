const Card = ({ 
    children, 
    title = '', 
    subtitle = '',
    onClick = null,
    className = '',
    hoverable = false
  }) => {
    const hoverClass = hoverable ? 'hover:shadow-lg hover:scale-[1.02] transition-all cursor-pointer' : '';
    
    return (
      <div 
        onClick={onClick}
        className={`bg-white rounded-lg shadow-md p-6 ${hoverClass} ${className}`}
      >
        {(title || subtitle) && (
          <div className="mb-4">
            {title && <h3 className="text-xl font-bold text-gray-800">{title}</h3>}
            {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    );
  };
  
  export default Card;