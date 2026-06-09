'use strict';

const service = require('../services/post.service');
const { ok } = require('../utils/response');

/**
 * Controllers: traduzem HTTP <-> serviço. Não contêm regra de negócio.
 * Erros são repassados ao middleware central via `next(err)`.
 */

/** POST /api/posts */
async function create(req, res, next) {
  try {
    const { title, content, author } = req.body;
    const post = await service.createPost({ title, content, author });
    return ok(res, post, undefined, 201);
  } catch (err) {
    return next(err);
  }
}

/** GET /api/posts */
function list(req, res, next) {
  try {
    const posts = service.listPosts();
    return ok(res, posts, { total: posts.length });
  } catch (err) {
    return next(err);
  }
}

/** GET /api/posts/search?title=&author= */
function search(req, res, next) {
  try {
    const { title, author } = req.query;
    const posts = service.searchPosts({ title, author });
    return ok(res, posts, {
      total: posts.length,
      criteria: { title: title || null, author: author || null },
    });
  } catch (err) {
    return next(err);
  }
}

/** GET /api/posts/:id */
function getById(req, res, next) {
  try {
    const post = service.getPostById(req.params.id);
    return ok(res, post);
  } catch (err) {
    return next(err);
  }
}

module.exports = { create, list, search, getById };
