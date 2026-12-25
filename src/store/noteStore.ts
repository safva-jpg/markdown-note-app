import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Note } from "../types";

interface NoteStore {
  notes: Note[];
  selectedNoteId: string | null;

  addNote: () => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectNote: (id: string | null) => void;
  togglePin: (id: string) => void;
}

export const useNoteStore = create<NoteStore>()(
  persist(
    (set) => ({
      notes: [],
      selectedNoteId: null,

      addNote: () => {
        const newNote: Note = {
          id: crypto.randomUUID(),
          title: "Untitled Note",
          content: "",
          tags: [],
          isPinned: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          notes: [newNote, ...state.notes],
          selectedNoteId: newNote.id,
        }));
      },

      updateNote: (id, updates) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  ...updates,
                  updatedAt: new Date().toISOString(),
                }
              : note
          ),
        })),

      deleteNote: (id) =>
        set((state) => ({
          notes: state.notes.filter((note) => note.id !== id),
          selectedNoteId:
            state.selectedNoteId === id
              ? null
              : state.selectedNoteId,
        })),

      selectNote: (id) =>
        set({ selectedNoteId: id }),

      togglePin: (id) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? { ...note, isPinned: !note.isPinned }
              : note
          ),
        })),
    }),
    {
      name: "markdown-notes-storage",
    }
  )
);