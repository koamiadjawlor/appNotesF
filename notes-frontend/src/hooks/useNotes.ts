import { useEffect, useState } from "react";
import notesService, { type NoteData, type NoteCategory } from "../services/notesService";

export function useNotes() {
  const [notes, setNotes] = useState<NoteData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  
  useEffect(() => {
    setLoading(true);
    notesService
      .getAll()
      .then((data) => {
        setNotes(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Impossible de charger les notes.");
        setLoading(false);
      });
  }, []);

  const addNote = async (note: Omit<NoteData, "id">) => {
    try {
      const createdNote = await notesService.create(note);
      setNotes((currentNotes) => [...currentNotes, createdNote]);
      setError("");
      return createdNote;
    } catch {
      setError("Impossible d’ajouter la note.");
      throw new Error("addNote failed");
    }
  };

  const updateNote = async (id: NoteData["id"], note: NoteData) => {
    try {
      const updatedNote = await notesService.update(id, note);
      setNotes((currentNotes) =>
        currentNotes.map((n) => (n.id === updatedNote.id ? updatedNote : n))
      );
      setError("");
      return updatedNote;
    } catch {
      setError("Impossible de modifier la note.");
      throw new Error("updateNote failed");
    }
  };

  const deleteNote = async (id: NoteData["id"]) => {
    try {
      await notesService.remove(id);
      setNotes((currentNotes) => currentNotes.filter((n) => n.id !== id));
      setError("");
    } catch {
      setError("Impossible de supprimer la note.");
      throw new Error("deleteNote failed");
    }
  };

  return {
    notes,
    loading,
    error,
    setError,
    addNote,
    updateNote,
    deleteNote,
    setNotes, // utile pour filtrer localement
  };
}