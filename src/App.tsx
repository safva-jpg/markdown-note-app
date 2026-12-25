import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useNoteStore } from "./store/noteStore";
import MarkdownEditor from "./components/MarkdownEditor";

function App() {
  const notes = useNoteStore((state) => state.notes);
  const selectedNoteId = useNoteStore((state) => state.selectedNoteId);
  const addNote = useNoteStore((state) => state.addNote);
  const updateNote = useNoteStore((state) => state.updateNote);
  const deleteNote = useNoteStore((state) => state.deleteNote);
  const selectNote = useNoteStore((state) => state.selectNote);
  const togglePin = useNoteStore((state) => state.togglePin);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "pinned">("all");
  const [darkMode, setDarkMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedNote = notes.find(
    (note) => note.id === selectedNoteId
  );

  const sortedNotes = useMemo(() => {
    return [...notes]
      .filter((note) => {
        const matchesSearch =
          note.title.toLowerCase().includes(search.toLowerCase()) ||
          note.content.toLowerCase().includes(search.toLowerCase()) ||
          note.tags.some((tag) =>
            tag.toLowerCase().includes(search.toLowerCase())
          );

        return matchesSearch &&
          (filter === "all" || note.isPinned);
      })
      .sort((a, b) => Number(b.isPinned) - Number(a.isPinned));
  }, [notes, search, filter]);

  useEffect(() => {
    const handleShortcuts = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "n"
      ) {
        event.preventDefault();
        addNote();
      }
    };

    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, [addNote]);

  const exportNotes = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-markdown-notes.json";
    link.click();

    URL.revokeObjectURL(url);
  };

  const importNotes = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const data: unknown = JSON.parse(await file.text());

      if (
        !Array.isArray(data) ||
        !data.every(
          (note) =>
            note &&
            typeof note.id === "string" &&
            typeof note.title === "string" &&
            typeof note.content === "string" &&
            Array.isArray(note.tags) &&
            typeof note.isPinned === "boolean" &&
            typeof note.createdAt === "string" &&
            typeof note.updatedAt === "string"
        )
      ) {
        throw new Error("Invalid file");
      }

      const existingIds = new Set(notes.map((note) => note.id));

      const importedNotes = data.map((note) => ({
        ...note,
        id: existingIds.has(note.id)
          ? crypto.randomUUID()
          : note.id,
      }));

      localStorage.setItem(
        "markdown-notes-storage",
        JSON.stringify({
          state: {
            notes: [...importedNotes, ...notes],
            selectedNoteId,
          },
          version: 0,
        })
      );

      window.location.reload();
    } catch {
      alert("Invalid notes file. Please select a valid JSON file.");
    }

    event.target.value = "";
  };

  const bg = darkMode ? "bg-slate-950 text-white" : "bg-[#f7f8fa] text-slate-800";
  const panel = darkMode
    ? "bg-slate-900 border-slate-800"
    : "bg-white border-slate-200";

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${bg}`}>

      {/* Sidebar */}
      <aside className={`w-full md:w-64 shrink-0 border-r p-6 ${panel}`}>

        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-xl font-bold">
            N
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Notes.</h1>
            <p className="text-xs text-slate-400">Your personal workspace</p>
          </div>
        </div>

        <button
          onClick={addNote}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-sm"
        >
          + Create New Note
        </button>

        <div className="mt-10">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-4">
            Workspace
          </p>

          <button
            onClick={() => setFilter("all")}
            className={`w-full flex justify-between items-center p-3 rounded-xl mb-2 ${
              filter === "all"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <span>📒 All Notes</span>
            <span className="text-xs">{notes.length}</span>
          </button>

          <button
            onClick={() => setFilter("pinned")}
            className={`w-full flex justify-between items-center p-3 rounded-xl ${
              filter === "pinned"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            <span>⭐ Pinned</span>
            <span className="text-xs">
              {notes.filter((note) => note.isPinned).length}
            </span>
          </button>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 space-y-2">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-3">
            Preferences
          </p>

          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full text-left p-3 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>

          <button
            onClick={exportNotes}
            className="w-full text-left p-3 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            📤 Export Notes
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full text-left p-3 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            📥 Import Notes
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={importNotes}
          />
        </div>

        <div className="mt-10 p-4 rounded-xl bg-blue-50">
          <p className="text-sm font-semibold text-blue-800">
            ✨ Stay Organized
          </p>
          <p className="text-xs text-blue-600 mt-2">
            Keep all your thoughts and ideas in one place.
          </p>
        </div>
      </aside>

      {/* Notes List */}
      <section className={`w-full md:w-80 shrink-0 border-r p-5 ${panel}`}>

        <div className="mb-6">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
            Your Workspace
          </p>
          <h2 className="text-2xl font-bold mt-2">My Notes</h2>
          <p className="text-sm text-slate-400 mt-1">
            {notes.length} notes in your collection
          </p>
        </div>

        <div className="relative mb-5">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="🔍 Search notes..."
            className={`w-full p-3 rounded-xl border outline-none text-sm ${
              darkMode
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-slate-50 border-slate-200"
            }`}
          />
        </div>

        {sortedNotes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">📝</div>
            <p className="font-semibold">No notes found</p>
            <p className="text-sm text-slate-400 mt-2">
              Create a new note or try another search.
            </p>
          </div>
        ) : (
          sortedNotes.map((note) => (
            <div
              key={note.id}
              onClick={() => selectNote(note.id)}
              className={`p-4 mb-3 rounded-2xl cursor-pointer border transition ${
                selectedNoteId === note.id
                  ? "bg-blue-50 border-blue-300 shadow-sm"
                  : darkMode
                    ? "bg-slate-800 border-slate-700 hover:border-slate-500"
                    : "bg-white border-slate-100 hover:border-blue-200 hover:shadow-sm"
              }`}
            >
              <div className="flex justify-between items-center gap-2">
                <h3 className="font-semibold truncate text-sm text-slate-800">
                  {note.title || "Untitled Note"}
                </h3>
                {note.isPinned && <span>📌</span>}
              </div>

              <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                {note.content || "No content yet..."}
              </p>

              {note.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-3">
                  {note.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs text-slate-400 mt-3">
                {new Date(note.updatedAt).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </section>

      {/* Main Editor */}
      <main className="flex-1 min-w-0 p-5 md:p-10">

        {selectedNote ? (
          <div className="max-w-6xl mx-auto">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <p className="text-xs uppercase tracking-widest text-slate-400 font-bold">
                  Workspace / Notes
                </p>
                <h2 className="text-2xl font-bold mt-2">
                  Note Editor
                </h2>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => togglePin(selectedNote.id)}
                  className="px-4 py-2 rounded-xl bg-yellow-100 text-yellow-700 text-sm font-semibold"
                >
                  {selectedNote.isPinned ? "Unpin" : "📌 Pin"}
                </button>

                <button
                  onClick={() => {
                    if (window.confirm("Delete this note?")) {
                      deleteNote(selectedNote.id);
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-red-50 text-red-600 text-sm font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className={`rounded-2xl border p-5 md:p-8 shadow-sm ${panel}`}>

              <input
                type="text"
                value={selectedNote.title}
                onChange={(event) =>
                  updateNote(selectedNote.id, {
                    title: event.target.value,
                  })
                }
                placeholder="Untitled Note"
                className={`w-full text-3xl md:text-4xl font-bold outline-none border-b pb-5 mb-6 ${
                  darkMode
                    ? "bg-slate-900 text-white border-slate-700"
                    : "bg-white text-slate-800 border-slate-100"
                }`}
              />

              <div className="mb-7">
                <label className="block text-sm font-semibold mb-2">
                  🏷️ Note Tags
                </label>

                <input
                  type="text"
                  value={selectedNote.tags.join(", ")}
                  onChange={(event) =>
                    updateNote(selectedNote.id, {
                      tags: [
                        ...new Set(
                          event.target.value
                            .split(",")
                            .map((tag) => tag.trim())
                            .filter(Boolean)
                        ),
                      ],
                    })
                  }
                  placeholder="work, personal, ideas..."
                  className={`w-full p-3 rounded-xl border outline-none text-sm ${
                    darkMode
                      ? "bg-slate-800 border-slate-700 text-white"
                      : "bg-slate-50 border-slate-200"
                  }`}
                />
              </div>

              <MarkdownEditor
                noteId={selectedNote.id}
                content={selectedNote.content}
              />

            </div>
          </div>
        ) : (
          <div className="min-h-[70vh] flex flex-col items-center justify-center text-center">

            <div className="w-24 h-24 rounded-3xl bg-blue-100 flex items-center justify-center text-5xl mb-6">
              📝
            </div>

            <h2 className="text-3xl font-bold">
              Welcome to Notes
            </h2>

            <p className="text-slate-400 mt-3 max-w-sm">
              Your ideas deserve a beautiful space.
              Create a note and start writing.
            </p>

            <button
              onClick={addNote}
              className="mt-7 bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl font-semibold shadow-sm"
            >
              + Create Your First Note
            </button>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;