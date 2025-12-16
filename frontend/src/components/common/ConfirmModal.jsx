import { useState } from 'react';
import { AlertTriangle, X, Check } from 'lucide-react';
import Button from './Button';

const ConfirmModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  type = 'danger',
  requireInput = false,
  inputPlaceholder = '',
  expectedInput = ''
}) => {
  const [inputValue, setInputValue] = useState('');

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (requireInput) {
      if (inputValue === expectedInput) {
        onConfirm();
        setInputValue('');
      } else {
        const tempToast = document.createElement('div');
        tempToast.className = 'fixed top-4 right-4 bg-red-50 border-l-4 border-red-500 rounded-lg shadow-lg p-4 z-50 animate-slide-in';
        tempToast.innerHTML = `
          <div class="flex items-center space-x-3">
            <svg class="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <span class="text-red-800 font-medium">El texto ingresado no coincide</span>
          </div>
        `;
        document.body.appendChild(tempToast);
        setTimeout(() => tempToast.remove(), 3000);
        return;
      }
    } else {
      onConfirm();
    }
  };

  const handleClose = () => {
    setInputValue('');
    onClose();
  };

  const colors = {
    danger: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'text-red-600',
      button: 'danger'
    },
    warning: {
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      icon: 'text-yellow-600',
      button: 'primary'
    },
    info: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-600',
      button: 'primary'
    }
  };

  const style = colors[type];

  // Función para renderizar el mensaje
  const renderMessage = () => {
    if (typeof message === 'string') {
      // Si es string, dividir por saltos de línea
      return message.split('\n').map((line, index) => {
        if (line.trim() === '') {
          return <div key={index} className="h-2" />;
        }
        // Detectar si la línea empieza con • o ⚠️
        if (line.trim().startsWith('•') || line.trim().startsWith('⚠️')) {
          return (
            <p key={index} className="text-gray-700 flex items-start space-x-2">
              <span>{line.substring(0, 2)}</span>
              <span>{line.substring(2)}</span>
            </p>
          );
        }
        return <p key={index} className="text-gray-700">{line}</p>;
      });
    }
    // Si es JSX, renderizarlo directamente
    return <div className="text-gray-700">{message}</div>;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-slide-in">
        {/* Header con color */}
        <div className={`${style.bg} ${style.border} border-b p-6`}>
          <div className="flex items-start space-x-4">
            <div className={`flex-shrink-0 ${style.icon}`}>
              <AlertTriangle className="w-8 h-8" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-900">{title}</h3>
            </div>
            <button
              onClick={handleClose}
              className="flex-shrink-0 p-1 hover:bg-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-3">
          {renderMessage()}

          {requireInput && (
            <div className="space-y-2 pt-2">
              <label className="block text-sm font-medium text-gray-700">
                {inputPlaceholder}
              </label>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={expectedInput}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                autoFocus
              />
              <p className="text-xs text-gray-500">
                Escribe exactamente: <span className="font-mono font-bold">{expectedInput}</span>
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex space-x-3 justify-end">
          <Button
            variant="outline"
            onClick={handleClose}
          >
            {cancelText}
          </Button>
          <Button
            variant={style.button}
            onClick={handleConfirm}
            className="flex items-center space-x-2"
          >
            <Check className="w-4 h-4" />
            <span>{confirmText}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;