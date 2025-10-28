export const AppConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  corsOrigin: process.env.FRONTEND_URL || 'http://localhost:5173',
};

export const appConfig = {
  provide: 'APP_CONFIG',
  useValue: AppConfig,
};
