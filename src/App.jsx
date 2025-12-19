import { useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

/**
 * PII Hider App
 *
 * Simple, single-screen application to find and replace text based on user-defined pairs.
 */

function App() {
  // --- State ---
  const [text, setText] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [pairs, setPairs] = useState(() => {
    try {
      const saved = localStorage.getItem("pii-hider-pairs");
      return saved ? JSON.parse(saved) : [{ id: "1", find: "", replace: "" }];
    } catch (e) {
      return [{ id: "1", find: "", replace: "" }];
    }
  });

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem("pii-hider-pairs", JSON.stringify(pairs));
  }, [pairs]);

  // --- Handlers ---
  const handleAddPair = () => {
    setPairs([...pairs, { id: uuidv4(), find: "", replace: "" }]);
  };

  const handleRemovePair = (id) => {
    if (pairs.length === 1) {
      // If it's the last one, just clear it instead of removing
      setPairs([{ id: pairs[0].id, find: "", replace: "" }]);
      return;
    }
    setPairs(pairs.filter((p) => p.id !== id));
  };

  const handlePairChange = (id, field, value) => {
    setPairs(pairs.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  };

  const handleExecute = () => {
    let currentText = text;

    // Process pairs in order
    pairs.forEach((pair) => {
      if (!pair.find) return; // Skip empty find strings to avoid infinite loops or weirdness

      // Escape special characters in the find string for regex usage
      // We use global replacement
      const escapedFind = pair.find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedFind, "g");

      currentText = currentText.replace(regex, pair.replace);
    });

    setText(currentText);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar: Find/Replace Pairs */}
      <div className="sidebar">
        <h2>Find & Replace Pairs</h2>
        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: "0.9rem",
            marginBottom: "1.5rem",
          }}
        >
          Define the terms to find and what to replace them with. Operations
          execute top to bottom.
        </p>

        <div className="pair-list">
          {pairs.map((pair, index) => (
            <div key={pair.id} className="pair-item">
              <div className="input-group">
                <span className="input-label">Find</span>
                <input
                  type="text"
                  placeholder="e.g. John Doe"
                  value={pair.find}
                  onChange={(e) =>
                    handlePairChange(pair.id, "find", e.target.value)
                  }
                />
              </div>

              <div className="arrow-icon">→</div>

              <div className="input-group">
                <span className="input-label">Replace</span>
                <input
                  type="text"
                  placeholder="e.g. [REDACTED]"
                  value={pair.replace}
                  onChange={(e) =>
                    handlePairChange(pair.id, "replace", e.target.value)
                  }
                />
              </div>

              <button
                className="btn-icon"
                onClick={() => handleRemovePair(pair.id)}
                title="Remove pair"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>

        <button className="btn-secondary add-btn" onClick={handleAddPair}>
          + Add another pair
        </button>
      </div>

      {/* Main Content: Text Area */}
      <div className="main-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Content</h2>
          <button 
            className={`btn-secondary copy-btn ${isCopied ? 'copied' : ''}`} 
            onClick={handleCopy}
            disabled={!text}
          >
            {isCopied ? '✓ Copied!' : 'Copy Text'}
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your text here..."
        />

        <div className="execute-bar">
          <button className="btn-primary" onClick={handleExecute}>
            Execute Replace
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
