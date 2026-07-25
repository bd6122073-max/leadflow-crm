import React, { useState } from "react";
import { api } from "../api";

export default function PublicCapture() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "" });
  const [status, setStatus] = useState("idle"); // idle | busy | done | error
  const [error, setError] = useState(null);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("busy");
    setError(null);
    try {
      await api.post("/leads/public", { ...form, source: "website" });
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="public-form-wrap">
        <div className="card">
          <h2>Thanks, {form.name}!</h2>
          <p className="muted">We've received your details and someone from our team will reach out shortly.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="public-form-wrap">
      <div className="card">
        <h2>Talk to us</h2>
        <p className="muted">Tell us a bit about yourself and we'll be in touch.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <label>Full name *</label>
            <input required value={form.name} onChange={(e) => update("name", e.target.value)} />
          </div>
          <div className="form-row">
            <label>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </div>
          <div className="form-row">
            <label>Phone</label>
            <input value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </div>
          <div className="form-row">
            <label>Company</label>
            <input value={form.company} onChange={(e) => update("company", e.target.value)} />
          </div>
          {error && <div className="error-text">{error}</div>}
          <button className="btn" disabled={status === "busy"} type="submit">
            {status === "busy" ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
