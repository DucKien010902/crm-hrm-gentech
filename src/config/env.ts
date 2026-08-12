// Environment configuration
export const config = {
  apiBaseUrl: process.env.API_BASE_URL || 'https://apinsl.nsland.vn/api',
  nodeEnv: process.env.NODE_ENV || 'development',
};

// Get API base URL from environment variables
export const getApiBaseUrl = () => {
  // Next.js makes env variables available through next.config.ts
  return process.env.API_BASE_URL || 'https://apinsl.nsland.vn/api';
};

// Debug function to check environment variables
export const debugEnv = () => {
  console.log('Environment Variables:', {
    API_BASE_URL: process.env.API_BASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    // Log all env vars that start with NEXT_PUBLIC_
    ...Object.keys(process.env)
      .filter(key => key.startsWith('NEXT_PUBLIC_'))
      .reduce((obj, key) => {
        obj[key] = process.env[key];
        return obj;
      }, {} as Record<string, string | undefined>)
  });
};
