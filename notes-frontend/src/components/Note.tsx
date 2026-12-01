import type { NoteData } from "../services/notesService";

type NoteProps = {
  note: NoteData;
  onToggleImportance: (note: NoteData) => void;
  onToggleCompleted: (note: NoteData) => void;
  onDelete: (id: NoteData["id"]) => void;
};

function Note({ note, onToggleImportance, onToggleCompleted, onDelete }: NoteProps) {
  return (
    <li className={`note-card${note.completed ? " note-card--completed" : ""}`}>
      <div className="note-content">
        {/* nouveau : case à cocher */}
        <input
          type="checkbox"
          checked={note.completed}
          onChange={() => onToggleCompleted(note)}
          aria-label={`Marquer comme complétée : ${note.content}`}
        />
        <span style={{ textDecoration: note.completed ? "line-through" : "none" }}>
          {note.content}
        </span>
        {note.important && <span className="note-badge">Importante</span>}
        {note.category && <span className={`note-badge note-badge--${note.category.toLowerCase()}`}>{note.category}</span>}
        {/* nouveau : badge d'état */}
        <span className="note-badge">{note.completed ? "Complétée" : "À faire"}</span>
      </div>
      <div className="note-actions">
        <button
          type="button"
          onClick={() => onToggleImportance(note)}
          aria-pressed={note.important}
        >
          {note.important ? "Retirer des importantes" : "Marquer importante"}
        </button>
        <button
          className="button-delete"
          type="button"
          onClick={() => onDelete(note.id)}
          aria-label={`Supprimer la note : ${note.content}`}
        >
          Supprimer
        </button>
      </div>
    </li>
  );
}

export default Note;