const express = require('express')
const { Pool } = require('pg')
const cors = require('cors')

const app = express()
app.use(express.json())
app.use(cors())

const db = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'projeto-cardapio',
  password: 'Lionel12@',
  port: 5432,
})

// Cria a tabela se não existir
db.query(`
  CREATE TABLE IF NOT EXISTS pratos (
    id SERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT NOT NULL,
    preco DECIMAL(10, 2) NOT NULL
  )
`)

// GET - lista todos
app.get('/pratos', async (req, res) => {
  const result = await db.query('SELECT * FROM pratos')
  res.json(result.rows)
})

// POST - cria novo
app.post('/pratos', async (req, res) => {
  const { nome, descricao, categoria, preco } = req.body
  const result = await db.query(
    'INSERT INTO pratos (nome, descricao, categoria, preco) VALUES ($1, $2, $3, $4) RETURNING *',
    [nome, descricao, categoria, preco]
  )
  res.status(201).json(result.rows[0])
})

// DELETE - remove
app.delete('/pratos/:id', async (req, res) => {
  const result = await db.query('DELETE FROM pratos WHERE id = $1 RETURNING *', [req.params.id])
  if (result.rows.length === 0) return res.status(404).json({ erro: 'Prato não encontrado' })
  res.json({ mensagem: 'Prato removido' })
})  

app.put('/pratos/:id', async (req, res) => {
  const { nome, descricao, categoria, preco } = req.body
  const result = await db.query(
    'UPDATE pratos SET nome = $1, descricao = $2, categoria = $3, preco = $4 WHERE id = $5 RETURNING *',
    [nome, descricao, categoria, preco, req.params.id]
  )
  if (result.rows.length === 0) return res.status(404).json({ erro: 'Prato não encontrado' })
  res.json(result.rows[0])
})

app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000')
})