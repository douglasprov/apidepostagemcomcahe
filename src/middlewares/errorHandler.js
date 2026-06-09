'use strict';

const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');

/** 404 para qualquer rota não mapeada. */
function notFound(req, res, next) {
  next(ApiError.notFound(`Rota não encontrada: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Corpo JSON malformado (lançado pelo express.json()).
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: { message: 'JSON inválido no corpo da requisição.' },
    });
  }

  const statusCode = err.statusCode || 500;
  const isServerError = statusCode >= 500;

  const body = {
    success: false,
    error: {
      message: isServerError && !err.isOperational
        ? 'Erro interno do servidor.'
        : err.message,
    },
  };

  if (err.details) body.error.details = err.details;
  if (env !== 'production' && isServerError) body.error.stack = err.stack;

  if (isServerError) {
    // eslint-disable-next-line no-console
    console.error('[ERRO]', err);
  }

  return res.status(statusCode).json(body);
}

module.exports = { notFound, errorHandler };
