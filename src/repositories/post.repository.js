'use strict';

const { randomUUID } = require('crypto');

/*
  Camada de persistência.
 
  Para manter o exercício focado em API/cache/compressão, usamos um
  armazenamento em memória (Map). A interface é a de um repositório real:
  trocar por Postgres/Mongo significa reescrever apenas este arquivo.
 */
class PostRepository {
  constructor() {
    /** @type {Map<string, object>} */
    this.posts = new Map();
    this.#seed();
  }

  /*Popula a edição inaugural do jornal com algumas matérias. */
  #seed() {
    const seeds = [
      {
        title: 'Tipógrafos descobrem o ponto e vírgula',
        content:
          'Em uma reviravolta histórica, redatores anunciam que o ponto e vírgula '
          + 'pode unir duas ideias sem precisar de conjunção. A vírgula reagiu com indignação.',
        author: 'Augusta Linotipo',
      },
      {
        title: 'Cache derruba tempo de resposta a níveis recordes',
        content:
          'Leitores relatam que as manchetes carregam tão rápido que já terminaram '
          + 'de ler antes mesmo de clicar. Especialistas creditam o feito ao Redis.',
        author: 'Heitor Memória',
      },
    ];

    for (const seed of seeds) {
      this.create(seed);
    }
  }

  /**
   * Cria uma postagem.
   * @param {{ title: string, content: string, author: string }} data
   * @returns {object}
   */
  create({ title, content, author }) {
    const post = {
      id: randomUUID(),
      title,
      content,
      author,
      createdAt: new Date().toISOString(),
    };
    this.posts.set(post.id, post);
    return post;
  }

  /** Retorna todas as postagens, da mais recente para a mais antiga. */
  findAll() {
    return [...this.posts.values()].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  /** Busca por id. Retorna null se não existir. */
  findById(id) {
    return this.posts.get(id) || null;
  }

  /**
   * Busca por título e/ou autor (case-insensitive, substring).
   * @param {{ title?: string, author?: string }} criteria
   */
  search({ title, author }) {
    const t = title ? title.toLowerCase() : null;
    const a = author ? author.toLowerCase() : null;

    return this.findAll().filter((post) => {
      const matchTitle = t ? post.title.toLowerCase().includes(t) : true;
      const matchAuthor = a ? post.author.toLowerCase().includes(a) : true;
      return matchTitle && matchAuthor;
    });
  }
}

// Singleton — uma única "tipografia" compartilhada por toda a aplicação.
module.exports = new PostRepository();
