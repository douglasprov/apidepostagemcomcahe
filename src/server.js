'use strict';

const app = require('./app');
const { port, env } = require('./config/env');

// Carrega o módulo de cache para iniciar a conexão com o Redis logo no boot.
require('./config/redis');

const banner = `
  ┌──────────────────────────────────────────────┐
  │                                                │
  │     T H E   G A Z E T T E   🗞️                 │
  │     "Postagens fresquinhas, servidas do cache" │
  │                                                │
  └──────────────────────────────────────────────┘
`;

const server = app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(banner);
  // eslint-disable-next-line no-console
  console.log(`🚀 The Gazette no ar  → http://localhost:${port}  [${env}]`);
  // eslint-disable-next-line no-console
  console.log(`📚 Documentação       → http://localhost:${port}/docs`);
  // eslint-disable-next-line no-console
  console.log(`❤️  Health check       → http://localhost:${port}/health\n`);
});

// Encerramento gracioso.
function shutdown(signal) {
  // eslint-disable-next-line no-console
  console.log(`\n${signal} recebido — encerrando a edição...`);
  server.close(() => process.exit(0));
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

module.exports = server;
