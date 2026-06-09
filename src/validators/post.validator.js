'use strict';

const { body, param, query } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Regras de validação declarativas (express-validator).
 * O resultado é checado pelo middleware `validate`.
 */

const createPostRules = [
  body('title')
    .exists({ checkFalsy: true }).withMessage('O título é obrigatório.')
    .bail()
    .isString().withMessage('O título deve ser texto.')
    .trim()
    .isLength({ min: 3, max: 160 })
    .withMessage('O título deve ter entre 3 e 160 caracteres.'),

  body('content')
    .exists({ checkFalsy: true }).withMessage('O conteúdo é obrigatório.')
    .bail()
    .isString().withMessage('O conteúdo deve ser texto.')
    .trim()
    .isLength({ min: 1, max: 10000 })
    .withMessage('O conteúdo deve ter entre 1 e 10000 caracteres.'),

  body('author')
    .exists({ checkFalsy: true }).withMessage('O autor é obrigatório.')
    .bail()
    .isString().withMessage('O autor deve ser texto.')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('O autor deve ter entre 2 e 80 caracteres.'),
];

const idParamRules = [
  param('id')
    .isUUID().withMessage('O id informado deve ser um UUID válido.'),
];

const searchRules = [
  query('title').optional().trim().isLength({ min: 1 })
    .withMessage('O parâmetro "title" não pode ser vazio.'),
  query('author').optional().trim().isLength({ min: 1 })
    .withMessage('O parâmetro "author" não pode ser vazio.'),
];

/**
 * Garante que a busca recebeu ao menos um critério.
 * (express-validator valida formato; esta regra é de "negócio" da rota.)
 */
function requireSearchCriteria(req, res, next) {
  if (!req.query.title && !req.query.author) {
    return next(
      ApiError.badRequest('Informe ao menos um critério de busca: "title" ou "author".')
    );
  }
  return next();
}

module.exports = {
  createPostRules,
  idParamRules,
  searchRules,
  requireSearchCriteria,
};
