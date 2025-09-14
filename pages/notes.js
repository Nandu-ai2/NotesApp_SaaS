// pages/notes.js
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Home, FileText, Settings, LogOut, Menu } from "lucide-react";

export default function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const router = useRouter();

  // ✅ Always check for Supabase access token
  const supabaseAccessToken =
    typeof window !== "undefined"
      ? localStorage.getItem("supabaseAccessToken")
      : null;

  // Load notes
  useEffect(() => {
    if (!supabaseAccessToken) {
      router.push("/login");
      return;
    }

    async function fetchNotes() {
      try {
        setLoading(true);
        const res = await fetch("/api/notes", {
          headers: { Authorization: `Bearer ${supabaseAccessToken}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch notes");
        setNotes(data);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchNotes();
  }, [supabaseAccessToken, router]);

  // Create / update note
  async function handleSave(e) {
    e.preventDefault();
    try {
      const method = editingId ? "PUT" : "POST";
      const url = editingId ? `/api/notes/${editingId}` : "/api/notes";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseAccessToken}`,
        },
        body: JSON.stringify({ title, body }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error saving note");

      if (editingId) {
        setNotes(notes.map((n) => (n.id === editingId ? data : n)));
      } else {
        setNotes([data, ...notes]);
      }

      setTitle("");
      setBody("");
      setEditingId(null);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // Delete note
  async function handleDelete(id) {
    if (!confirm("Delete this note?")) return;
    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${supabaseAccessToken}` },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Delete failed");
      }

      setNotes(notes.filter((n) => n.id !== id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  function handleLogout() {
    localStorage.clear();
    router.push("/login");
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } md:block w-64 bg-white shadow-xl fixed md:relative z-20`}
      >
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-indigo-600">🚀 SaaS App</h1>
        </div>
        <nav className="p-4 space-y-2">
          <button
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-indigo-100"
            onClick={() => router.push("/dashboard")}
          >
            <Home size={18} /> Dashboard
          </button>
          <button className="flex items-center gap-2 w-full px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700">
            <FileText size={18} /> Notes
          </button>
          <button
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-indigo-100"
            onClick={() => router.push("/settings")}
          >
            <Settings size={18} /> Settings
          </button>
          <button
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg hover:bg-red-100 text-red-600"
            onClick={handleLogout}
          >
            <LogOut size={18} /> Logout
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow px-4 py-3 flex items-center justify-between md:hidden">
          <h2 className="text-lg font-bold text-indigo-600">📝 Notes</h2>
          <button
            className="text-gray-600"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={20} />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          {/* Add/Edit Form */}
          <form
            onSubmit={handleSave}
            className="bg-white p-6 rounded-xl shadow mb-8"
          >
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? "Edit Note" : "Create Note"}
            </h2>
            <input
              type="text"
              placeholder="Title"
              className="w-full border px-4 py-2 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-400 outline-none"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <textarea
              placeholder="Write your note..."
              className="w-full border px-4 py-2 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-400 outline-none"
              rows="4"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                {editingId ? "Update" : "Add"} Note
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle("");
                    setBody("");
                  }}
                  className="bg-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {/* Error */}
          {error && <p className="text-red-600 mb-4">{error}</p>}

          {/* Notes List */}
          {loading ? (
            <p className="text-gray-600">Loading notes...</p>
          ) : notes.length === 0 ? (
            <p className="text-gray-500">No notes yet. Start by adding one!</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="bg-white shadow rounded-xl p-5 hover:shadow-lg transition"
                >
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    {note.title}
                  </h3>
                  <p className="text-gray-600 mb-3">{note.body}</p>
                  <p className="text-xs text-gray-400 mb-4">
                    {new Date(note.created_at).toLocaleString()}
                  </p>
                  <div className="flex justify-between">
                    <button
                      onClick={() => {
                        setEditingId(note.id);
                        setTitle(note.title);
                        setBody(note.body);
                      }}
                      className="text-indigo-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
