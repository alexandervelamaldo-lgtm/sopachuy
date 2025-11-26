import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../sopachuy.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🔍 Verificando usuarios en la base de datos...\n');

db.all('SELECT id, username, password, name, role, is_active FROM users', [], async (err, rows) => {
  if (err) {
    console.error('❌ Error:', err);
    return;
  }

  if (rows.length === 0) {
    console.log('⚠️  No hay usuarios en la base de datos');
    db.close();
    return;
  }

  console.log(`✅ Encontrados ${rows.length} usuarios:\n`);

  for (const user of rows) {
    console.log(`Usuario: ${user.username}`);
    console.log(`  ID: ${user.id}`);
    console.log(`  Nombre: ${user.name}`);
    console.log(`  Rol: ${user.role}`);
    console.log(`  Activo: ${user.is_active ? 'Sí' : 'No'}`);
    console.log(`  Hash: ${user.password.substring(0, 20)}...`);
    
    // Probar contraseñas comunes
    const testPasswords = ['Admin123', 'Mozo123', 'Caja123', 'admin', 'mozo', 'caja'];
    
    for (const testPass of testPasswords) {
      const match = await bcrypt.compare(testPass, user.password);
      if (match) {
        console.log(`  ✅ CONTRASEÑA CORRECTA: "${testPass}"`);
        break;
      }
    }
    console.log('');
  }

  db.close();
});
