'use strict';

/**
 * Resposta de sucesso padronizada.
 * Mantém um envelope consistente em toda a API:
 *   { "success": true, "data": ..., "meta": { ... } }
 *
 * @param {import('express').Response} res
 * @param {*} data Conteúdo principal da resposta.
 * @param {object} [meta] Metadados opcionais (ex.: total de itens).
 * @param {number} [status=200] Código HTTP.
 */
function ok(res, data, meta = undefined, status = 200) {
  const body = { success: true, data };
  if (meta !== undefined) body.meta = meta;
  return res.status(status).json(body);
}

module.exports = { ok };
