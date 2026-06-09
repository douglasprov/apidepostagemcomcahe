'use strict';

/**
 * Erro de aplicação com código HTTP associado.
 * `isOperational = true` indica um erro esperado/tratável (não um bug),
 * cuja mensagem pode ser exibida ao cliente com segurança.
 */
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, details = null) {
    return new ApiError(400, message, details);
  }

  static notFound(message = 'Recurso não encontrado') {
    return new ApiError(404, message);
  }

  static internal(message = 'Erro interno do servidor') {
    return new ApiError(500, message);
  }
}

module.exports = ApiError;
