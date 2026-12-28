import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: Number(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
};

export function getAllowedOrigins() {
  const raw = config.frontendUrl || '';
  const origins = raw
    .split(',')
    .map((s) => s.trim().replace(/\/$/, '').toLowerCase())
    .filter(Boolean);

  if (config.nodeEnv !== 'production') {
    const devDefaults = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:4173'];
    for (const o of devDefaults) {
      if (!origins.includes(o)) origins.push(o);
    }
  }
  return origins;
}
