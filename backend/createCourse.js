const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function createCourse() {
  try {
    const course = await prisma.course.create({
      data: {
        name: 'Electrónica Básica 2024',
        description: 'Curso de electrónica básica',
        academicTerm: '2024-1',
        accessCode: 'ELEC2024',
        professorId: 'cmfyo71j2000013u4xpx7dbud',
        isActive: true
      }
    });
    
    console.log('✅ Curso creado exitosamente:');
    console.log('   Nombre:', course.name);
    console.log('   Código:', course.accessCode);
    console.log('   ID:', course.id);
    
  } catch (error) {
    console.error('❌ Error creando curso:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createCourse();