'use strict';

const repository = require('../repositories/post.repository');
const ApiError = require('../utils/ApiError');
const { clearCache } = require('../config/redis');

/**
 * Camada de serviço: concentra as regras de negócio e orquestra
 * repositório + cache. Os controllers não devem conter lógica de negócio.
 */

/**
 * Cria uma nova postagem e invalida o cache de leituras.
 * @param {{ title: string, content: string, author: string }} payload
 */
async function createPost(payload) {
  const post = repository.create({
    title: payload.title,
    content: payload.content,
    author: payload.author,
  });

  // Uma nova edição saiu — descartamos as cópias antigas em cache.
  await clearCache();

  return post;
}

/** Lista todas as postagens. */
function listPosts() {
  return repository.findAll();
}

/**
 * Busca uma postagem por id.
 * @param {string} id
 * @throws {ApiError} 404 quando não encontrada.
 */
function getPostById(id) {
  const post = repository.findById(id);
  if (!post) {
    throw ApiError.notFound(`Nenhuma postagem encontrada com o id "${id}".`);
  }
  return post;
}

/**
 * Busca postagens por título e/ou autor.
 * @param {{ title?: string, author?: string }} criteria
 */
function searchPosts(criteria) {
  return repository.search(criteria);
}

module.exports = {
  createPost,
  listPosts,
  getPostById,
  searchPosts,
};
