import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';

const Toast = ({ message, type = 'success', isOpen, onClose, duration = 3000 }) => {
  useEffect(() => {
    if (isOpen && duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  const styles = {
    success: {
      bg: 'bg-green-50 border-green-500',
      icon: <CheckCircle className="w-6 h-6 text-green-600" />,
      text: 'text-green-800'
    },
    error: {
      bg: 'bg-red-50 border-red-500',
      icon: <XCircle className="w-6 h-6 text-red-600" />,
      text: 'text-red-800'
    },
    warning: {
      bg: 'bg-yellow-50 border-yellow-500',
      icon: <AlertCircle className="w-6 h-6 text-yellow-600" />,
      text: 'text-yellow-800'
    },
    info: {
      bg: 'bg-blue-50 border-blue-500',
      icon: <AlertCircle className="w-6 h-6 text-blue-600" />,
      text: 'text-blue-800'
    }
  };

  const style = styles[type];

  return (
    <div className="fixed top-4 right-4 z-50 animate-slide-in">
      <div className={`${style.bg} border-l-4 rounded-lg shadow-lg p-4 max-w-md flex items-start space-x-3`}>
        <div className="flex-shrink-0">
          {style.icon}
        </div>
        <div className={`flex-1 ${style.text} font-medium`}>
          {message}
        </div>
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:bg-white rounded p-1 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;