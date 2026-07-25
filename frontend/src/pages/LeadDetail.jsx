import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../api";

const STATUSES = ["new", "contacted", "qualified", "won", "lost"];

export default function LeadDetail() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [lead, setLead] = useState(null);
  const [notes, setNotes] = useState([]);
  const [activity, setActivity] = useState([]);
  const [users, setUsers] = useState([]);
  const [noteText, setNoteText] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.role === "admin";
  const canModify = isAdmin || lead?.assigned_to === user?.id;

  async function load() {
    setLoading(true);
    try {
      const res = await api.get(`/leads/${id}`, token);
      setLead(res.lead);
      setNotes(res.notes);
      setActivity(res.activity);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    if (isAdmin) {
      api.get("/auth/users", token).then((res) => setUsers(res.users)).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function updateStatus(newStatus) {
    try {
      const res = await api.patch(`/leads/${id}`, { status: newStatus }, token);
      setLead(res.lead);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function reassign(userId) {
    try {
      const res = await api.patch(`/leads/${id}`, { assigned_to: userId || null }, token);
      setLead(res.lead);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function addNote(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    try {
      await api.post(`/leads/${id}/notes`, { content: noteText }, token);
      setNoteText("");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="muted">Loading...</p>;
  if (error && !lead) return <div className="error-text">{error}</div>;

  return (
    <div>
      <Link to="/leads" className="muted">
        ← Back to leads
      </Link>
      <h1>{lead.name}</h1>

      <div className="card">
        <p>
          <strong>Email:</strong> {lead.email || "—"} &nbsp; <strong>Phone:</strong>{" "}
          {lead.phone || "—"} &nbsp; <strong>Company:</strong> {lead.company || "—"}
        </p>
        <p>
          <strong>Status:</strong> <span className={`badge ${lead.status}`}>{lead.status}</span>
        </p>

        {canModify && (
          <div className="form-row" style={{ maxWidth: 240 }}>
            <label>Change status</label>
            <select value={lead.status} onChange={(e) => updateStatus(e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        )}

        {isAdmin && (
          <div className="form-row" style={{ maxWidth: 240 }}>
            <label>Assigned to (admin only)</label>
            <select
              value={lead.assigned_to || ""}
              onChange={(e) => reassign(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role})
                </option>
              ))}
            </select>
          </div>
        )}

        {!canModify && (
          <p className="muted">This lead isn't assigned to you, so it's read-only.</p>
        )}
        {error && <div className="error-text">{error}</div>}
      </div>

      <div className="card">
        <h3>Notes</h3>
        {canModify && (
          <form onSubmit={addNote} style={{ marginBottom: 12 }}>
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a note about this lead..."
            />
            <button className="btn" style={{ marginTop: 8 }} type="submit">
              Add note
            </button>
          </form>
        )}
        {notes.length === 0 ? (
          <p className="muted">No notes yet.</p>
        ) : (
          notes.map((n) => (
            <div key={n.id} style={{ marginBottom: 10 }}>
              <div className="muted">
                {n.author_name || "Unknown"} · {n.created_at}
              </div>
              <div>{n.content}</div>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <h3>Activity trail</h3>
        {activity.map((a) => (
          <div key={a.id} className="muted" style={{ marginBottom: 6 }}>
            {a.created_at} — <strong>{a.action}</strong>
            {a.author_name ? ` by ${a.author_name}` : ""}
            {a.details ? `: ${a.details}` : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
