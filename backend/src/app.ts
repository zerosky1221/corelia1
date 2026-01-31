import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import fastifyStatic from '@fastify/static';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import path from 'path';
import { config } from './config/index.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { usersRoutes } from './modules/users/users.routes.js';
import { assetsRoutes } from './modules/assets/assets.routes.js';
import { dealsRoutes } from './modules/deals/deals.routes.js';
import { messagesRoutes } from './modules/messages/messages.routes.js';
import { reviewsRoutes } from './modules/reviews/reviews.routes.js';
import { transactionsRoutes } from './modules/transactions/transactions.routes.js';
import { uploadRoutes } from './modules/upload/upload.routes.js';
import { documentsRoutes } from './modules/documents/documents.routes.js';
import { auctionsRoutes } from './modules/auctions/auctions.routes.js';
import { notificationsRoutes } from './modules/notifications/notifications.routes.js';
import { listingsRoutes } from './modules/listings/listings.routes.js';
import { startBot, stopBot } from './lib/telegram.js';

const fastify = Fastify({
  logger: {
    level: config.nodeEnv === 'development' ? 'info' : 'warn',
  },
});

async function bootstrap() {
  // CORS
  await fastify.register(cors, {
    origin: true,
    credentials: true,
  });

  // JWT
  await fastify.register(jwt, {
    secret: config.jwt.secret,
  });

  // Multipart (file uploads)
  await fastify.register(multipart, {
    limits: {
      fileSize: config.upload.maxFileSize,
    },
  });

  // Static files (uploaded images)
  await fastify.register(fastifyStatic, {
    root: path.resolve(config.upload.dir),
    prefix: '/uploads/',
  });

  // Swagger documentation
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Corelia API',
        description: 'P2P Digital Asset Trading Platform API',
        version: '1.0.0',
      },
      servers: [
        {
          url: `http://localhost:${config.port}`,
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  await fastify.register(swaggerUi, {
    routePrefix: '/documentation',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
  });

  // Error handling
  fastify.setErrorHandler(errorMiddleware);

  // Health check
  fastify.get('/health', async () => 'OK');

  // Debug: Log all registered routes
  fastify.addHook('onRoute', (routeOptions) => {
    console.log(`[Route] ${routeOptions.method} ${routeOptions.url}`);
  });

  // Register routes
  await fastify.register(authRoutes, { prefix: '/api/auth' });
  await fastify.register(usersRoutes, { prefix: '/api/users' });
  await fastify.register(assetsRoutes, { prefix: '/api/assets' });
  await fastify.register(dealsRoutes, { prefix: '/api/deals' });
  await fastify.register(messagesRoutes, { prefix: '/api/deals' });
  await fastify.register(reviewsRoutes, { prefix: '/api/deals' });
  await fastify.register(transactionsRoutes, { prefix: '/api/transactions' });
  await fastify.register(uploadRoutes, { prefix: '/api/upload' });
  await fastify.register(documentsRoutes, { prefix: '/api/documents' });
  await fastify.register(auctionsRoutes, { prefix: '/api/auctions' });
  await fastify.register(notificationsRoutes, { prefix: '/api/notifications' });
  await fastify.register(listingsRoutes, { prefix: '/api/listings' });

  // Start Telegram bot
  await startBot();

  // Start server
  try {
    await fastify.listen({ port: config.port, host: '0.0.0.0' });
    console.log(`Server running at http://localhost:${config.port}`);
    console.log(`API docs at http://localhost:${config.port}/documentation`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  await stopBot();
  await fastify.close();
  process.exit(0);
});

bootstrap();
