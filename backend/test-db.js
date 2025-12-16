const { PrismaClient } = require('@prisma/client');
const dotenv = require('dotenv');

dotenv.config();

const prisma = new PrismaClient();

async function testDatabase() {
  try {
    console.log('🔍 Probando conexión a Railway PostgreSQL...');
    
    // Probar conexión
    await prisma.$connect();
    console.log('✅ Conexión exitosa!');
    
    // Verificar tablas creadas
    const tables = await prisma.$queryRaw`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename;
    `;
    
    console.log('📋 Tablas creadas en Railway:');
    tables.forEach(table => {
      console.log(`   ✅ ${table.tablename}`);
    });
    
    console.log('\n🎉 Base de datos configurada correctamente!');
    console.log('📊 Próximo paso: Crear APIs de autenticación');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();