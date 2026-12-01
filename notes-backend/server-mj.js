import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";

const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

const CURRENT_USER_ID = 1 ; // Valeur par défaut si non envoyée

// Connexion à la base XAMPP
const pool = mysql.createPool({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "",
  database: "notes_app",
});

// MySQL renvoie 0/1 : on les convertit en vrais booléens
const toNote = (row) => ({
  ...row,
  important: Boolean(row.important),
  completed: Boolean(row.completed),
});

const isValid = ({ content, important, category, completed }) =>
  typeof content === "string" &&
  typeof important === "boolean" &&
  typeof category === "string" &&
  typeof completed === "boolean";

const ERROR_MESSAGE =
  "content and category must be strings; important and completed must be booleans";

app.get("/notes", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM notes");
    res.json(rows.map(toNote));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/notes", async (req, res) => {
  const { content, important = false, category, completed = false, userId } = req.body ?? {};
  
  if (!isValid({ content, important, category, completed })) {
    return res.status(400).json({ error: ERROR_MESSAGE });
  }

  const currentUserId = userId || CURRENT_USER_ID;

  try {
    // mysql2 convertit automatiquement true/false en 1/0 pour MySQL
    const [result] = await pool.query(
      "INSERT INTO notes (content, important, category, completed, user_id) VALUES (?, ?, ?, ?, ?)",
      [content, important, category, completed, currentUserId],
    );
    
    res.status(201).json({ id: result.insertId, content, important, category, completed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.put("/notes/:id", async (req, res) => {
  const { content, important, category, completed } = req.body ?? {};
  
  if (!isValid({ content, important, category, completed })) {
    return res.status(400).json({ error: ERROR_MESSAGE });
  }

  try {
    const [result] = await pool.query(
      "UPDATE notes SET content = ?, important = ?, category = ?, completed = ? WHERE id = ?",
      [content, important, category, completed, req.params.id],
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Note not found" });
    }
    
    res.json({ id: Number(req.params.id), content, important, category, completed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.delete("/notes/:id", async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM notes WHERE id = ?", [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Note not found" });
    }
    
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});