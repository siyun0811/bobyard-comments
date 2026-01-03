import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_BASE = "http://127.0.0.1:8000";

function formatDate(isoString) {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString();
}

function Avatar({ name }) {
  const letter = (name?.trim()?.[0] || "?").toUpperCase();
  return <div className="avatar">{letter}</div>;
}

function CommentCard({
  comment,
  editingId,
  editText,
  setEditText,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  busyId,
}) {
  const isEditing = editingId === comment.id;
  const isBusy = busyId === comment.id;

  return (
    <div className="card">
      <div className="cardHeader">
        <Avatar name={comment.author} />
        <div className="meta">
          <div className="authorRow">
            <span className="author">{comment.author}</span>
            <span className="dot">•</span>
            <span className="date">{formatDate(comment.created_at)}</span>
          </div>
          <div className="likes">👍 {comment.likes}</div>
        </div>
      </div>

      {!isEditing ? (
        <div className="text">{comment.text}</div>
      ) : (
        <div className="editBox">
          <textarea
            className="textarea"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            rows={4}
          />
          <div className="row">
            <button className="btnPrimary" onClick={onSaveEdit} disabled={isBusy}>
              {isBusy ? "Saving..." : "Save"}
            </button>
            <button className="btn" onClick={onCancelEdit} disabled={isBusy}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {comment.image ? (
        <div className="imageWrap">
          <img className="image" src={comment.image} alt="comment attachment" />
        </div>
      ) : null}

      <div className="actions">
        {!isEditing ? (
          <>
            <button
              className="btn"
              onClick={() => onStartEdit(comment)}
              disabled={isBusy}
              title="Edit comment text"
            >
              Edit
            </button>
            <button
              className="btnDanger"
              onClick={() => onDelete(comment.id)}
              disabled={isBusy}
              title="Delete comment"
            >
              {isBusy ? "Deleting..." : "Delete"}
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

export default function App() {
  const [comments, setComments] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | error
  const [error, setError] = useState("");

  // Add
  const [newText, setNewText] = useState("");
  const [adding, setAdding] = useState(false);

  // Edit
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // Busy per card (save/delete)
  const [busyId, setBusyId] = useState(null);

  const totalLikes = useMemo(
    () => comments.reduce((sum, c) => sum + (Number(c.likes) || 0), 0),
    [comments]
  );

  async function loadComments() {
    setStatus("loading");
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/comments/`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setComments(Array.isArray(data) ? data : []);
      setStatus("idle");
    } catch (e) {
      setStatus("error");
      setError(e?.message || "Failed to load");
    }
  }

  useEffect(() => {
    loadComments();
  }, []);

  async function addComment() {
    const text = newText.trim();
    if (!text) return;

    setAdding(true);
    try {
      const res = await fetch(`${API_BASE}/api/comments/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setNewText("");
      await loadComments();
    } catch (e) {
      alert(`Add failed: ${e?.message || e}`);
    } finally {
      setAdding(false);
    }
  }

  function startEdit(comment) {
    setEditingId(comment.id);
    setEditText(comment.text || "");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText("");
  }

  async function saveEdit() {
    const id = editingId;
    const text = editText.trim();
    if (!id) return;
    if (!text) {
      alert("Text cannot be empty.");
      return;
    }

    setBusyId(id);
    try {
      const res = await fetch(`${API_BASE}/api/comments/${id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      cancelEdit();
      await loadComments();
    } catch (e) {
      alert(`Edit failed: ${e?.message || e}`);
    } finally {
      setBusyId(null);
    }
  }

  async function deleteComment(id) {
    if (!window.confirm("Delete this comment?")) return;

    setBusyId(id);
    try {
      const res = await fetch(`${API_BASE}/api/comments/${id}/`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) throw new Error(`HTTP ${res.status}`);
      if (editingId === id) cancelEdit();
      await loadComments();
    } catch (e) {
      alert(`Delete failed: ${e?.message || e}`);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="pageWide">
      <header className="topbar">
        <div>
          <h1 className="title">Comments</h1>
          <p className="subtitle">
            {comments.length} comments • {totalLikes} total likes
          </p>
        </div>
        <button className="btn" onClick={loadComments} disabled={status === "loading"}>
          {status === "loading" ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {/* Add new comment */}
      <section className="composer">
        <div className="composerTitle">Add a comment (as Admin)</div>
        <textarea
          className="textarea"
          placeholder="Write a new comment..."
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          rows={3}
        />
        <div className="row">
          <button className="btnPrimary" onClick={addComment} disabled={adding}>
            {adding ? "Posting..." : "Post"}
          </button>
          <div className="hint">
            Backend will set <code>author=Admin</code> and <code>created_at=now()</code>.
          </div>
        </div>
      </section>

      {status === "error" ? (
        <div className="error">
          <div className="errorTitle">Could not load comments</div>
          <div className="errorMsg">{error}</div>
          <div className="errorHint">
            Make sure Django is running at <code>{API_BASE}</code>.
          </div>
        </div>
      ) : null}

      <main className="grid">
        {comments.map((c) => (
          <CommentCard
            key={c.id}
            comment={c}
            editingId={editingId}
            editText={editText}
            setEditText={setEditText}
            onStartEdit={startEdit}
            onCancelEdit={cancelEdit}
            onSaveEdit={saveEdit}
            onDelete={deleteComment}
            busyId={busyId}
          />
        ))}
      </main>

      <footer className="footer">
        <span>Backend:</span> <code>{API_BASE}/api/comments/</code>
      </footer>
    </div>
  );
}
