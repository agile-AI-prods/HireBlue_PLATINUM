import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function updateAdminCredentials() {
  try {
    // Get admin credentials from environment variables
    const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
    const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;
    const adminName = process.env.DEFAULT_ADMIN_NAME;

    if (!adminEmail || !adminPassword || !adminName) {
      console.error('❌ Missing admin credentials in environment variables');
      console.error('Required: DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD, DEFAULT_ADMIN_NAME');
      return;
    }

    console.log('🔍 Looking for existing admin account...');

    // Find existing admin account
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    if (!existingAdmin) {
      console.log('❌ No admin account found. Run the seeder first: npx tsx prisma/seed-admin.ts');
      return;
    }

    console.log(`📧 Found admin account: ${existingAdmin.email}`);

    // Hash the new password
    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    // Update the admin account with new credentials
    const updatedAdmin = await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: adminName,
        // Keep the same role and other fields
      }
    });

    console.log('✅ Admin credentials updated successfully!');
    console.log(`📧 New Email: ${updatedAdmin.email}`);
    console.log(`👤 New Name: ${updatedAdmin.name}`);
    console.log('🔑 Password updated (hashed)');
    console.log('⚠️  You can now login with the new credentials from your .env file');
    
  } catch (error) {
    console.error('❌ Error updating admin credentials:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updateAdminCredentials();
