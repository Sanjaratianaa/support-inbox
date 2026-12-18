import { useEffect, useState } from "react";

const API = "http://localhost:3000";

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try {
      const res = await fetch(`${API}/tickets`);
      setTickets(await res.json());
    } catch {
      setError("Cannot reach the API");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    const res = await fetch(`${API}/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, body }),
    });
    if (!res.ok) {
      setError("Could not create the ticket");
      return;
    }
    setSubject("");
    setBody("");
    load();
  }

  const routed = tickets.filter((t) => t.autoRouted);
  const review = tickets.filter((t) => !t.autoRouted);

  return (
    <div style={{ maxWidth: 800, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Support inbox</h1>

      <form onSubmit={submit} style={{ display: "grid", gap: 8 }}>
        <input
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
        <textarea
          placeholder="Message"
          rows={4}
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button disabled={!body.trim()}>Send ticket</button>
      </form>
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <Section title="Routed automatically" tickets={routed} />
      <Section title="Needs a human" tickets={review} />
    </div>
  );
}

function Section({ title, tickets }) {
  return (
    <>
      <h2>{title} ({tickets.length})</h2>
      {tickets.map((t) => (
        <div key={t.id} style={{ borderBottom: "1px solid #8884", padding: "8px 0" }}>
          <strong>{t.subject || "(no subject)"}</strong>
          <div>{t.body}</div>
          <small>
            Topic: {t.topic.label} ({Math.round(t.topic.confidence * 100)}%) · Urgency
            suggestion: {t.urgency.label} ({Math.round(t.urgency.confidence * 100)}%)
          </small>
        </div>
      ))}
    </>
  );
}