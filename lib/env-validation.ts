import 'dotenv/config';

interface EnvVarConfig {
  name: string;
  required: boolean;
  description: string;
}

const environmentConfigs: EnvVarConfig[] = [
  {
    name: 'DATABASE_URL',
    required: true,
    description: 'PostgreSQL database connection string'
  },
  {
    name: 'BETTER_AUTH_SECRET',
    required: true,
    description: 'Secret key for Better Auth encryption'
  },
  {
    name: 'BETTER_AUTH_URL',
    required: true,
    description: 'Base URL for Better Auth endpoints'
  },
  {
    name: 'NEXT_PUBLIC_BETTER_AUTH_URL',
    required: true,
    description: 'Public URL for Better Auth client-side'
  },
  {
    name: 'NODE_ENV',
    required: false,
    description: 'Node environment (development, production, test)'
  },
  {
    name: 'POSTGRES_DB',
    required: false,
    description: 'PostgreSQL database name'
  },
  {
    name: 'POSTGRES_USER',
    required: false,
    description: 'PostgreSQL username'
  },
  {
    name: 'POSTGRES_PASSWORD',
    required: false,
    description: 'PostgreSQL password'
  }
];

export function validateEnvironment(): void {
  const errors: string[] = [];
  const warnings: string[] = [];

  environmentConfigs.forEach(config => {
    const value = process.env[config.name];

    if (config.required && !value) {
      errors.push(`Missing required environment variable: ${config.name} (${config.description})`);
    } else if (value && config.name === 'DATABASE_URL') {
      // Validate DATABASE_URL format
      try {
        new URL(value);
      } catch (error) {
        errors.push(`Invalid DATABASE_URL format: ${error.message}`);
      }
    } else if (value && config.name === 'BETTER_AUTH_SECRET') {
      // Validate BETTER_AUTH_SECRET length
      if (value.length < 32) {
        warnings.push(`BETTER_AUTH_SECRET should be at least 32 characters long for security`);
      }
      if (value === 'your_secret_key_here' || value === 'your-super-secret-key-change-in-production') {
        warnings.push(`BETTER_AUTH_SECRET is using a default value - please change it in production`);
      }
    }
  });

  // Log warnings
  if (warnings.length > 0) {
    console.warn('⚠️  Environment Warnings:');
    warnings.forEach(warning => console.warn(`   - ${warning}`));
  }

  // Throw errors for critical issues
  if (errors.length > 0) {
    console.error('❌ Environment Validation Errors:');
    errors.forEach(error => console.error(`   - ${error}`));
    throw new Error('Environment validation failed. Please check your .env file.');
  }

  console.log('✅ Environment validation passed');
}

// Export validated environment variables
export const env = {
  DATABASE_URL: process.env.DATABASE_URL!,
  BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET!,
  BETTER_AUTH_URL: process.env.BETTER_AUTH_URL!,
  NEXT_PUBLIC_BETTER_AUTH_URL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL!,
  NODE_ENV: process.env.NODE_ENV || 'development',
  POSTGRES_DB: process.env.POSTGRES_DB,
  POSTGRES_USER: process.env.POSTGRES_USER,
  POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
};