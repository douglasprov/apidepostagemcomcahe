'use strict';

const { Router } = require('express');

const controller = require('../controllers/post.controller');
const validate = require('../middlewares/validate');
const { cacheRoute } = require('../config/redis');
const { redis } = require('../config/env');
const {
  createPostRules,
  idParamRules,
  searchRules,
  requireSearchCriteria,
} = require('../validators/post.validator');

const router = Router();

// Opcoes de cache reutilizadas pelas rotas de leitura.
const readCache = () => cacheRoute({ expire: redis.ttl });

// POST /api/posts -> cria uma nova postagem
router.post('/', createPostRules, validate, controller.create);

// GET /api/posts -> lista todas (cacheado)
router.get('/', readCache(), controller.list);

// GET /api/posts/search -> busca por titulo e/ou autor (cacheado)
// IMPORTANTE: precisa vir ANTES de "/:id"
router.get('/search', searchRules, requireSearchCriteria, validate, readCache(), controller.search);

// GET /api/posts/:id -> busca por id (cacheado)
router.get('/:id', idParamRules, validate, readCache(), controller.getById);

module.exports = router;
