import { sequelize, testConnection, syncDatabase } from './database';
import '../models/Merchant';
import '../models/Card';
import '../models/Session';

async function migrate() {
  try {
    console.log('🔄 Starting database migration...\n');

    // Test connection
    await testConnection();

    // Sync all models
    await syncDatabase();

    console.log('\n✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
