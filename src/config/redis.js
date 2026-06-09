'use strict';

const expressRedisCache = require('express-redis-cache');
const { redis } = require('./env');

/*
  Instância do express-redis-cache.
 
  A conexão é tentada de forma assíncrona quando este módulo é carregado.
  Importante: a API NUNCA deve cair caso o Redis esteja fora do ar — por isso
  controlamos o estado da conexão e o middleware de cache simplesmente é
  ignorado (next()) quando não há Redis disponível.
 */
const cache = expressRedisCache({
  prefix: redis.prefix,
  host: redis.host,
  port: redis.port,
  expire: redis.ttl,
});

let connected = false;
let warnedOnce = false;

cache.on('connected', () => {
  connected = true;
  warnedOnce = false;
  // eslint-disable-next-line no-console
  console.log(`🗄️  Redis conectado — cache ATIVO em ${redis.host}:${redis.port} (TTL ${redis.ttl}s)`);
});

cache.on('disconnected', () => {
  connected = false;
});

// Sem este listener o EventEmitter lançaria a exceção e derrubaria o processo.
cache.on('error', (err) => {
  connected = false;
  if (!warnedOnce) {
    warnedOnce = true;
    // eslint-disable-next-line no-console
    console.warn(
      `⚠️  Redis indisponível — a API segue funcionando SEM cache. (${err.code || err.message})`
    );
  }
});

/*
 * Wrapper sobre `cache.route()` que só ativa o cache quando o Redis está
 * conectado. Caso contrário, segue o fluxo normal sem cachear.
 *
 * @param {object} [options] Opções repassadas ao express-redis-cache (ex.: expire).
 */
function cacheRoute(options = {}) {
  const middleware = cache.route(options);
  return function cacheRouteMiddleware(req, res, next) {
    if (!connected) return next();
    return middleware(req, res, next);
  };
}

/**
 * Invalida entradas do cache. Usado após operações de escrita (POST) para
 * garantir que listagens/buscas reflitam o novo estado.
 *
 * @param {string} [pattern='*'] Padrão de chaves a remover (wildcard).
 * @returns {Promise<number>} Quantidade de entradas removidas.
 */
function clearCache(pattern = '*') {
  return new Promise((resolve) => {
    if (!connected) return resolve(0);
    cache.del(pattern, (err, deleted) => resolve(err ? 0 : deleted));
  });
}

module.exports = {
  cache,
  cacheRoute,
  clearCache,
  isConnected: () => connected,
};
