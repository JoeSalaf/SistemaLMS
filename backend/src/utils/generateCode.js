// Generar código de curso único
const generateCourseCode = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

// Generar código con formato específico (ejemplo: ELE-2025-A1B2)
const generateFormattedCourseCode = (subject = 'CURSO', year = new Date().getFullYear()) => {
  const randomPart = generateCourseCode(4);
  return `${subject}-${year}-${randomPart}`;
};

// Validar formato de código de curso
const isValidCourseCode = (code) => {
  if (!code || typeof code !== 'string') {
    return false;
  }
  
  // Código simple: 6-12 caracteres alfanuméricos
  const simplePattern = /^[A-Z0-9]{6,12}$/;
  
  // Código con formato: XXX-YYYY-XXXX
  const formattedPattern = /^[A-Z]{2,6}-\d{4}-[A-Z0-9]{4}$/;
  
  return simplePattern.test(code) || formattedPattern.test(code);
};

// Generar código único verificando que no exista en la base de datos
const generateUniqueCourseCode = async (prisma, attempts = 5) => {
  for (let i = 0; i < attempts; i++) {
    const code = generateCourseCode(8);
    
    // Verificar si el código ya existe
    const existingCourse = await prisma.course.findUnique({
      where: { accessCode: code }  // ← CORREGIDO AQUÍ
    });
    
    if (!existingCourse) {
      return code;
    }
  }
  
  // Si después de varios intentos no se genera uno único, usar timestamp
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomSuffix = generateCourseCode(4);
  return `${timestamp}${randomSuffix}`.slice(0, 10);
};

// Generar múltiples códigos únicos
const generateMultipleUniqueCodes = async (prisma, count = 1) => {
  const codes = [];
  
  for (let i = 0; i < count; i++) {
    const code = await generateUniqueCourseCode(prisma);
    codes.push(code);
  }
  
  return codes;
};

module.exports = {
  generateCourseCode,
  generateFormattedCourseCode,
  isValidCourseCode,
  generateUniqueCourseCode,
  generateMultipleUniqueCodes
};