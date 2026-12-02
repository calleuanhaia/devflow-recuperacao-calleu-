const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'devflow_db'
});

db.connect(err => {
    if (err) {
        console.error('Erro ao conectar ao MySQL:', err);
        return;
    }
    console.log('Conectado ao banco de dados MySQL!');
});

// --- ROTAS DA API ---

// ROTA READ
app.get('/projetos', (req, res) => {
    const q = "SELECT * FROM projetos";
    db.query(q, (err, data) => {
        if (err) return res.status(500).json(err);
        return res.status(200).json(data);
    });
});

// ROTA CREATE
app.post('/projetos', (req, res) => {
    const q = "INSERT INTO projetos (`codigo`, `titulo`, `descricao`, `orcamento`, `chave_acesso`) VALUES (?)";
    const values = [
        req.body.codigo,
        req.body.titulo,
        req.body.descricao,
        req.body.orcamento,
        req.body.chave_acesso
    ];

    db.query(q, [values], (err, data) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: "Já existe um projeto cadastrado com este código." });
            }
            return res.status(500).json(err);
        }
        return res.status(201).json({ message: "Projeto criado com sucesso." });
    });
});

// ROTA UPDATE
app.put('/projetos/:id', (req, res) => {
    const projetoId = req.params.id;
    const q = "UPDATE projetos SET `codigo` = ?, `titulo` = ?, `descricao` = ?, `orcamento` = ?, `chave_acesso` = ? WHERE `id` = ?";
    const values = [
        req.body.codigo,
        req.body.titulo,
        req.body.descricao,
        req.body.orcamento,
        req.body.chave_acesso
    ];

    db.query(q, [...values, projetoId], (err, data) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: "Já existe um projeto cadastrado com este código." });
            }
            return res.status(500).json(err);
        }
        return res.status(200).json({ message: "Projeto atualizado com sucesso." });
    });
});

// ROTA DELETE
app.delete('/projetos/:id', (req, res) => {
    const projetoId = req.params.id;
    const q = "DELETE FROM projetos WHERE `id` = ?";

    db.query(q, [projetoId], (err, data) => {
        if (err) return res.status(500).json(err);
        return res.status(200).json({ message: "Projeto deletado com sucesso." });
    });
});

// --- Inicialização do Servidor ---
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});