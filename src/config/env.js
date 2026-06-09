'use strict';

require('dotenv').config();

/*
 * Configuração central da aplicação.
 * Tudo que vier de variáveis de ambiente passa por aqui — assim o resto
 * do código nunca lê `process.env` diretamente.
 */
const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 3000,

  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: Number(process.env.REDIS_PORT) || 6379,
    prefix: process.env.REDIS_PREFIX || 'gazette',
    // TTL padrão do cache, em segundos.
    ttl: Number(process.env.CACHE_TTL) || 60,
  },
};

module.exports = config;
