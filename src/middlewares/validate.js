'use strict';

const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Coleta os erros acumulados pelas regras do express-validator.
 * Se houver qualquer falha, encaminha um ApiError 400 com a lista de
 * problemas por campo para o tratador central de erros.
 */
module.exports = function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((e) => ({
    field: e.path,
    message: e.msg,
  }));

  return next(ApiError.badRequest('Dados inválidos na requisição.', details));
};
