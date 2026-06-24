import { useState } from 'react';

const SAMPLE_INPUT = `A->B
A->C
B->D
C->E
E->F
X->Y
Y->Z
Z->X
P->Q
Q->R
G->H
G->H
G->I
hello
1->2
A->`;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function parseLines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function treeToLines(tree) {
  const root = Object.keys(tree)[0];
  if (!root) return ['(empty)'];

  const lines = [root];

  function walk(node, prefix) {
    const keys = Object.keys(node).sort();
    keys.forEach((key, index) => {
      const last = index === keys.length - 1;
      lines.push(`${prefix}${last ? '└── ' : '├── '}${key}`);
      walk(node[key], `${prefix}${last ? '    ' : '│   '}`);
    });
  }

  walk(tree[root], '');
  return lines;
}

function TreeView({ tree }) {
  return (
    <div className="tree-view">
      {treeToLines(tree).map((line) => (
        <div className="tree-line" key={line}>
          {line}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setResponse(null);

    const data = parseLines(input);
    if (data.length === 0) {
      setError('Add at least one edge like A->B before submitting.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/bfhl`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });

      const body = await res.json();
      if (!res.ok) {
        throw new Error(body.error || 'Something went wrong on the server.');
      }
      setResponse(body);
    } catch (err) {
      setError(err.message || 'Could not reach the API. Check if it is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <h1>Hierarchy Builder</h1>
          <p>
            Paste parent-child edges and inspect trees, cycles, and invalid entries.
            Built for the Chitkara BFHL challenge.
          </p>
        </div>
        <span className="badge">Aditi Saini · 2310991510</span>
      </header>

      <div className="layout">
        <section className="panel">
          <h2>Input edges</h2>
          <form onSubmit={handleSubmit}>
            <textarea
              className="input-area"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={'One edge per line\nExample: A->B'}
              spellCheck={false}
            />
            <div className="actions">
              <button className="btn btn-primary" type="submit" disabled={loading}>
                {loading ? 'Processing…' : 'Analyze hierarchy'}
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setInput(SAMPLE_INPUT)}
              >
                Load sample data
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => {
                  setInput('');
                  setResponse(null);
                  setError('');
                }}
              >
                Clear
              </button>
            </div>
          </form>
          <p className="hint">
            Valid format: single uppercase letters with <code>-&gt;</code> (e.g. A-&gt;B)
          </p>
        </section>

        <section className="panel">
          <h2>Results</h2>

          {error && <div className="error-box">{error}</div>}

          {!error && !response && (
            <div className="empty-state">Submit edges to see hierarchies and summary here.</div>
          )}

          {response && (
            <>
              <div className="summary-grid">
                <div className="summary-card">
                  <span>Total trees</span>
                  <strong>{response.summary?.total_trees ?? 0}</strong>
                </div>
                <div className="summary-card">
                  <span>Total cycles</span>
                  <strong>{response.summary?.total_cycles ?? 0}</strong>
                </div>
                <div className="summary-card">
                  <span>Largest tree root</span>
                  <strong>{response.summary?.largest_tree_root || '—'}</strong>
                </div>
              </div>

              {(response.invalid_entries?.length > 0 || response.duplicate_edges?.length > 0) && (
                <div style={{ marginBottom: '1rem' }}>
                  {response.invalid_entries?.length > 0 && (
                    <div style={{ marginBottom: '0.6rem' }}>
                      <strong>Invalid entries</strong>
                      <div className="tag-row">
                        {response.invalid_entries.map((item) => (
                          <span className="tag warn" key={item}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {response.duplicate_edges?.length > 0 && (
                    <div>
                      <strong>Duplicate edges</strong>
                      <div className="tag-row">
                        {response.duplicate_edges.map((item) => (
                          <span className="tag" key={item}>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {response.hierarchies?.map((item) => (
                <article className="hierarchy-card" key={item.root}>
                  <div className="hierarchy-head">
                    <h3>Root: {item.root}</h3>
                    <span className={`pill ${item.has_cycle ? 'cycle' : 'ok'}`}>
                      {item.has_cycle ? 'Cycle' : `Depth ${item.depth}`}
                    </span>
                  </div>
                  {item.has_cycle ? (
                    <div className="tree-view">
                      <div className="tree-line">Cycle detected — tree not rendered.</div>
                    </div>
                  ) : (
                    <TreeView tree={item.tree} />
                  )}
                </article>
              ))}
            </>
          )}
        </section>
      </div>

      <p className="footer-note">
        API endpoint: {API_URL}/bfhl · Frontend by Aditi Saini
      </p>
    </div>
  );
}
