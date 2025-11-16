import { createApp } from './app';
import { config } from './config/env';

/**
 * Start the Express server
 */
function startServer(): void {
  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log('=================================');
    console.log('🚀 Afaq Donor API Server Started');
    console.log('=================================');
    console.log(`Environment: ${config.nodeEnv}`);
    console.log(`Port: ${config.port}`);
    console.log(`URL: ${config.apiBaseUrl}`);
    console.log(`Mock Mode: ${config.mockMode ? 'ENABLED' : 'DISABLED'}`);
    console.log(`Supported Currencies: ${config.currency.supported.join(', ')}`);
    console.log('=================================');
    console.log('📚 API Endpoints:');
    console.log(`  - Auth:     ${config.apiBaseUrl}/api/auth`);
    console.log(`  - Payment:  ${config.apiBaseUrl}/api/payment`);
    console.log(`  - Currency: ${config.apiBaseUrl}/api/currency`);
    console.log(`  - Health:   ${config.apiBaseUrl}/api/health`);
    console.log('=================================');
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
      process.exit(0);
    });
  });
}

// Start the server if this file is run directly
if (require.main === module) {
  startServer();
}

export { startServer };
