import { useState, type FormEvent } from "react";
import "./App.css";
import Note from "./components/Note";
import { useNotes } from "./hooks/useNotes";
import type { NoteData, NoteCategory } from "./services/notesService";
import useOnlineStatus from "./hooks/useOnlinestatus";

const CATEGORIES: NoteCategory[] = ["WORK", "SCHOOL", "PERSONAL", "URGENT"];

function App() {
  const {
    notes,
    loading,
    error,
    setError,
    addNote,
    updateNote,
    deleteNote,
  } = useNotes();

  const [newNote, setNewNote] = useState("");
  const [showAll, setShowAll] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<NoteCategory>("PERSONAL");
  const [categoryFilter, setCategoryFilter] = useState<NoteCategory | "">("");
  const isOnline = useOnlineStatus();

  const handleAddNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = newNote.trim();
    if (!content) {
      setError("Veuillez entrer une note.");
      return;
    }
    if (content.length > 100) {
      setError("La note ne doit pas dépasser 100 caractères.");
      return;
    }
    try {
      await addNote({
        content,
        important: false,
        category: selectedCategory,
        completed: false,
      });
      setNewNote("");
      setError("");
    } catch {
      // erreur déjà gérée dans le hook
    }
  };

  const toggleImportance = async (note: NoteData) => {
    try {
      await updateNote(note.id, { ...note, important: !note.important });
      setError("");
    } catch {
      // erreur déjà gérée dans le hook
    }
  };

  const toggleCompleted = async (note: NoteData) => {
    try {
      await updateNote(note.id, { ...note, completed: !note.completed });
      setError("");
    } catch {
      // erreur déjà gérée dans le hook
    }
  };

  const visibleNotes = notes.filter(
    (note) =>
      (showAll || note.important) &&
      (!categoryFilter || note.category === categoryFilter)
  );

  return (
    <main className="notes-app">
      {!isOnline && (
        <div style={{ background: "#ffcccc", color: "#900", padding: "8px", textAlign: "center" }}>
          Vous êtes hors ligne. Certaines fonctionnalités peuvent être indisponibles.
        </div>
      )}
      <header className="notes-header">
        <p className="eyebrow">Votre espace personnel</p>
        <h1>Notes</h1>
        <p className="notes-subtitle">Toutes vos idées importantes, au même endroit.</p>
      </header>

      <form className="note-form" onSubmit={handleAddNote}>
        <label htmlFor="note-content">Ajouter une note</label>
        <input
          id="note-content"
          value={newNote}
          maxLength={100}
          onChange={(event) => setNewNote(event.target.value)}
          placeholder="Écrivez votre idée ici..."
        />

        <select
          id="note-category"
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value as NoteCategory)}
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <button className="button-primary" type="submit" disabled={newNote.trim().length === 0}>
          Enregistrer
        </button>
        <p className="character-count">{newNote.length}/100</p>
      </form>

      {error && <p className="error-message" role="alert">{error}</p>}
      {loading && <p className="loading-state">Chargement de vos notes...</p>}

      <section aria-labelledby="notes-list-heading">
        <div className="notes-toolbar">
          <h2 id="notes-list-heading">
            {showAll ? "Toutes les notes" : "Notes importantes"}
            <span className="notes-count">({visibleNotes.length})</span>
          </h2>
          <button
            className="button-filter"
            type="button"
            onClick={() => setShowAll((current) => !current)}
            aria-pressed={!showAll}
          >
            {showAll ? "Voir les importantes" : "Voir toutes les notes"}
          </button>
          <label className="category-filter">
            <span>Catégorie :</span>
            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value as NoteCategory | "")}
            >
              <option value="">Toutes</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </div>

        {visibleNotes.length > 0 ? (
          <ul className="notes-list">
            {visibleNotes.map((note) => (
              <Note
                key={note.id}
                note={note}
                onToggleImportance={toggleImportance}
                onToggleCompleted={toggleCompleted}
                onDelete={deleteNote}
              />
            ))}
          </ul>
        ) : (
          !loading && (
            <p className="empty-state">
              {showAll
                ? "Aucune note pour le moment. Ajoutez votre première idée ci-dessus."
                : "Aucune note importante pour le moment."}
            </p>
          )
        )}
      </section>
    </main>
  );
}

export default App;