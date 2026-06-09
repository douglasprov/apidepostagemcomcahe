'use strict';

const { port } = require('../config/env');


const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'The Gazette API 🗞️',
    version: '1.0.0',
    description:
      'API REST para gerenciamento de postagens, com cache em memória (Redis) '
      + 'e compressão de respostas HTTP. Arquitetura em camadas: rotas → '
      + 'controllers → services → repository.',
    license: { name: 'MIT' },
  },
  servers: [{ url: `http://localhost:${port}`, description: 'Servidor local' }],
  tags: [{ name: 'Posts', description: 'Operações sobre postagens' }],
  paths: {
    '/api/posts': {
      get: {
        tags: ['Posts'],
        summary: 'Lista todas as postagens',
        description: 'Retorna todas as postagens. Resposta cacheada via Redis.',
        responses: {
          200: {
            description: 'Lista de postagens',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PostListResponse' },
              },
            },
          },
        },
      },
      post: {
        tags: ['Posts'],
        summary: 'Cria uma nova postagem',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/PostInput' },
              example: {
                title: 'Compressão gzip economiza bytes e nervos',
                content: 'O middleware compression reduziu o payload em 80%.',
                author: 'Clara Deflate',
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Postagem criada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PostResponse' },
              },
            },
          },
          400: {
            description: 'Dados inválidos',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/posts/search': {
      get: {
        tags: ['Posts'],
        summary: 'Busca postagens por título e/ou autor',
        parameters: [
          {
            name: 'title',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Trecho do título (case-insensitive).',
          },
          {
            name: 'author',
            in: 'query',
            required: false,
            schema: { type: 'string' },
            description: 'Trecho do autor (case-insensitive).',
          },
        ],
        responses: {
          200: {
            description: 'Resultado da busca',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PostListResponse' },
              },
            },
          },
          400: {
            description: 'Nenhum critério informado',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/posts/{id}': {
      get: {
        tags: ['Posts'],
        summary: 'Busca uma postagem por id',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          200: {
            description: 'Postagem encontrada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PostResponse' },
              },
            },
          },
          404: {
            description: 'Postagem não encontrada',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      Post: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string' },
          content: { type: 'string' },
          author: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      PostInput: {
        type: 'object',
        required: ['title', 'content', 'author'],
        properties: {
          title: { type: 'string', minLength: 3, maxLength: 160 },
          content: { type: 'string', minLength: 1, maxLength: 10000 },
          author: { type: 'string', minLength: 2, maxLength: 80 },
        },
      },
      PostResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { $ref: '#/components/schemas/Post' },
        },
      },
      PostListResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: true },
          data: { type: 'array', items: { $ref: '#/components/schemas/Post' } },
          meta: {
            type: 'object',
            properties: { total: { type: 'integer', example: 2 } },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          error: {
            type: 'object',
            properties: {
              message: { type: 'string' },
              details: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    field: { type: 'string' },
                    message: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = openapi;
