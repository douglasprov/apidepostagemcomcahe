'use strict';

const express = require('express');
const compression = require('compression');
const swaggerUi = require('swagger-ui-express');

const postRoutes = require('./routes/post.routes');
const { notFound, errorHandler } = require('./middlewares/errorHandler');
const openapi = require('./docs/openapi');

const app = express();

// ── Segurança/identidade básica ────────────────────────────────────────────
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Powered-By', 'The Gazette');
  next();
});

// ── Parsing de corpo JSON ───────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));

// ── Compressão de respostas HTTP ─────────────────────────────────────────────
// Comprime payloads acima do threshold (gzip/deflate/brotli conforme o client).
app.use(compression({ threshold: 512 }));

// ── Rotas utilitárias ─────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'The Gazette API',
      tagline: 'Todas as postagens que cabem em memória — e algumas em cache.',
      version: '1.0.0',
      docs: '/docs',
      health: '/health',
      endpoints: {
        create: 'POST /api/posts',
        list: 'GET /api/posts',
        search: 'GET /api/posts/search?title=&author=',
        getById: 'GET /api/posts/:id',
      },
    },
  });
});

app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } });
});

// ── Documentação (Swagger UI) ────────────────────────────────────────────────
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi, {
  customSiteTitle: 'The Gazette API — Docs',
}));
app.get('/docs.json', (req, res) => res.json(openapi));

// ── Recurso principal ─────────────────────────────────────────────────────────
app.use('/api/posts', postRoutes);

// ── 404 + tratamento central de erros (sempre por último) ─────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
