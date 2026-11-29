import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const fastify = Fastify({ logger: true });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5433,
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'nest',
  database: process.env.DB_NAME || 'crud_nest_db',
});

// RUTA RAÍZ (GET /)
fastify.get('/', async () => {
  return {
    framework: 'Fastify + TypeScript',
    estado: 'Activo',
    endpoint: 'http://localhost:3002/cursos',
  };
});

// 1. LISTAR TODOS (GET /cursos)
fastify.get('/cursos', async (_request, reply) => {
  try {
    const result = await pool.query('SELECT * FROM curso');
    return result.rows;
  } catch (error: any) {
    return reply.code(500).send({ error: error.message });
  }
});

// 2. OBTENER POR ID (GET /cursos/:id)
fastify.get('/cursos/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const result = await pool.query('SELECT * FROM curso WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ message: 'Curso no encontrado' });
    }
    return result.rows;
  } catch (error: any) {
    return reply.code(500).send({ error: error.message });
  }
});

// 3. CREAR (POST /cursos)
fastify.post('/cursos', async (request, reply) => {
  try {
    const { titulo, codigo, creditos, activo = true } = request.body as any;
    const result = await pool.query(
      'INSERT INTO curso (titulo, codigo, creditos, activo) VALUES ($1, $2, $3, $4) RETURNING *',
      [titulo, codigo, creditos, activo]
    );
    return reply.code(201).send(result.rows);
  } catch (error: any) {
    return reply.code(500).send({ error: error.message });
  }
});

// 4A. ACTUALIZAR COMPLETO (PUT /cursos/:id)
fastify.put('/cursos/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const { titulo, codigo, creditos, activo } = request.body as any;
    const result = await pool.query(
      'UPDATE curso SET titulo = $1, codigo = $2, creditos = $3, activo = $4 WHERE id = $5 RETURNING *',
      [titulo, codigo, creditos, activo, id]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ message: 'Curso no encontrado' });
    }
    return result.rows;
  } catch (error: any) {
    return reply.code(500).send({ error: error.message });
  }
});

// 4B. ACTUALIZAR PARCIAL (PATCH /cursos/:id - Compatible con Angular)
fastify.patch('/cursos/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const { titulo, codigo, creditos, activo } = request.body as any;
    const result = await pool.query(
      'UPDATE curso SET titulo = COALESCE($1, titulo), codigo = COALESCE($2, codigo), creditos = COALESCE($3, creditos), activo = COALESCE($4, activo) WHERE id = $5 RETURNING *',
      [titulo, codigo, creditos, activo, id]
    );
    if (result.rows.length === 0) {
      return reply.code(404).send({ message: 'Curso no encontrado' });
    }
    return result.rows;
  } catch (error: any) {
    return reply.code(500).send({ error: error.message });
  }
});

// 5. ELIMINAR (DELETE /cursos/:id)
fastify.delete('/cursos/:id', async (request, reply) => {
  try {
    const { id } = request.params as { id: string };
    const result = await pool.query('DELETE FROM curso WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return reply.code(404).send({ message: 'Curso no encontrado' });
    }
    return { message: 'Curso eliminado correctamente en Fastify' };
  } catch (error: any) {
    return reply.code(500).send({ error: error.message });
  }
});

const start = async () => {
  try {
    await fastify.register(cors);
    await fastify.listen({ port: 3002 });
    console.log('⚡ Servidor Fastify corriendo en http://localhost:3002');
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
