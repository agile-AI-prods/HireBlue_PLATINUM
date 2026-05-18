import { User } from '@prisma/client';

/**
 * Check if a user is the default admin based on environment variables
 */
export function isDefaultAdmin(user: User): boolean {
  const defaultAdminEmail = process.env.DEFAULT_ADMIN_EMAIL;
  
  if (!defaultAdminEmail) {
    return false;
  }
  
  return user.email === defaultAdminEmail && user.role === 'admin';
}

/**
 * Get default admin credentials from environment variables
 */
export function getDefaultAdminCredentials() {
  return {
    email: process.env.DEFAULT_ADMIN_EMAIL || '',
    password: process.env.DEFAULT_ADMIN_PASSWORD || '',
    name: process.env.DEFAULT_ADMIN_NAME || 'Admin'
  };
}

/**
 * Validate admin credentials against environment variables
 */
export function validateDefaultAdminCredentials(email: string, password: string): boolean {
  const credentials = getDefaultAdminCredentials();
  
  return email === credentials.email && password === credentials.password;
}

/**
 * Check if admin credentials are properly configured
 */
export function isAdminConfigured(): boolean {
  const credentials = getDefaultAdminCredentials();
  return !!(credentials.email && credentials.password && credentials.name);
}
