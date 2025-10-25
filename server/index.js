// server/index.js

// 1. Importations et configuration de base
const express = require('express');
const cors = require('cors');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');

const app = express();
const PORT = 3001;

// Configuration de la base de données
const adapter = new JSONFile('db.json');
const db = new Low(adapter);

// Initialiser la base de données avec des données par défaut si elle est vide
async function initializeDatabase() {
  await db.read();
  db.data = db.data || { tasks: [
    { id: 1, text: "Acheter du lait 🥛", completed: false },
    { id: 2, text: "Coder le backend de l'app ✅", completed: true },
    { id: 3, text: "Appeler le client pour le projet X", completed: false },
  ] };
  await db.write();
}

initializeDatabase();

// 2. Middlewares
app.use(cors());
app.use(express.json());

// ------------------------------------------------------------------
// 4. DÉFINITION DES ROUTES (C'EST ÇA, L'API !)
// ------------------------------------------------------------------

// Route pour OBTENIR (GET) toutes les tâches
app.get('/api/tasks', async (req, res) => {
  await db.read();
  res.json(db.data.tasks);
});

// Route pour AJOUTER (POST) une nouvelle tâche
app.post('/api/tasks', async (req, res) => {
  const { text } = req.body;
  const newTask = {
    id: Date.now(),
    text,
    completed: false,
  };
  
  db.data.tasks.push(newTask);
  await db.write();
  
  res.status(201).json(newTask);
});

// Route pour SUPPRIMER (DELETE) une tâche
app.delete('/api/tasks/:id', async (req, res) => {
  const taskId = parseInt(req.params.id, 10);
  
  db.data.tasks = db.data.tasks.filter(task => task.id !== taskId);
  await db.write();
  
  res.status(204).send();
});

// Route pour MODIFIER (PUT) l'état d'une tâche
app.put('/api/tasks/:id/toggle', async (req, res) => {
    const taskId = parseInt(req.params.id, 10);
    
    await db.read();
    const task = db.data.tasks.find(t => t.id === taskId);
    
    if (task) {
        task.completed = !task.completed;
        await db.write();
        res.json(task);
    } else {
        res.status(404).json({ message: "Tâche non trouvée" });
    }
});

// 5. Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur API démarré sur http://localhost:${PORT}`);
});
