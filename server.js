const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const db = new sqlite3.Database(':memory:', (err) => {
    if (err) console.error(err.message);
    console.log('Conectado à base de dados SQLite.');
});

db.serialize(() => {
    db.run(`CREATE TABLE produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT,
        quantidade_atual INTEGER,
        quantidade_minima INTEGER
    )`);


    const stmt = db.prepare("INSERT INTO produtos (nome, quantidade_atual, quantidade_minima) VALUES (?, ?, ?)");
    stmt.run("Arroz 5kg", 20, 10);
    stmt.run("Feijão Preto 1kg", 5, 10); // Este vai disparar o alerta!
    stmt.finalize();
});

// Rota da API para listar produtos (GET)
app.get('/api/produtos', (req, res) => {
    db.all("SELECT * FROM produtos", [], (err, rows) => {
        if (err) res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/produtos', (req, res) => {
    const { nome, quantidade_atual, quantidade_minima } = req.body;
    db.run("INSERT INTO produtos (nome, quantidade_atual, quantidade_minima) VALUES (?, ?, ?)",
        [nome, quantidade_atual, quantidade_minima],
        function(err) {
            if (err) res.status(500).json({ error: err.message });
            res.json({ id: this.lastID });
        }
    );
});

app.listen(port, () => {
    console.log(`Sistema Bipou a rodar na porta ${port}`);
});