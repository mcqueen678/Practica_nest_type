import express, { Request, Response } from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5433,
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASSWORD || 'nest',
  database: process.env.DB_NAME || 'crud_nest_db',
});

// RUTA RAÍZ (GET /)
app.get('/', (_req: Request, res: Response) => {
  res.json({
    framework: 'Express.js + TypeScript',
    estado: 'Activo',
    endpoint: 'http://localhost:3001/cursos',
  });
});

// 1. LISTAR TODOS (GET /cursos)
app.get('/cursos', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM curso');
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 2. OBTENER POR ID (GET /cursos/:id)
app.get('/cursos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM curso WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Curso no encontrado' });
    }
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 3. CREAR (POST /cursos)
app.post('/cursos', async (req: Request, res: Response) => {
  try {
    const { titulo, codigo, creditos, activo = true } = req.body;
    const result = await pool.query(
      'INSERT INTO curso (titulo, codigo, creditos, activo) VALUES ($1, $2, $3, $4) RETURNING *',
      [titulo, codigo, creditos, activo]
    );
    res.status(201).json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4A. ACTUALIZAR COMPLETO (PUT /cursos/:id)
app.put('/cursos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { titulo, codigo, creditos, activo } = req.body;
    const result = await pool.query(
      'UPDATE curso SET titulo = $1, codigo = $2, creditos = $3, activo = $4 WHERE id = $5 RETURNING *',
      [titulo, codigo, creditos, activo, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Curso no encontrado' });
    }
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 4B. ACTUALIZAR PARCIAL (PATCH /cursos/:id - Compatible con Angular)
app.patch('/cursos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { titulo, codigo, creditos, activo } = req.body;
    const result = await pool.query(
      'UPDATE curso SET titulo = COALESCE($1, titulo), codigo = COALESCE($2, codigo), creditos = COALESCE($3, creditos), activo = COALESCE($4, activo) WHERE id = $5 RETURNING *',
      [titulo, codigo, creditos, activo, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Curso no encontrado' });
    }
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// 5. ELIMINAR (DELETE /cursos/:id)
app.delete('/cursos/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM curso WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Curso no encontrado' });
    }
    res.json({ message: 'Curso eliminado correctamente en Express' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(3001, () => {
  console.log('🚀 Servidor Express corriendo en http://localhost:3001');
});
