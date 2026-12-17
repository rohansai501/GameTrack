import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

const EMPTY_FORM = {
  title: "",
  genre: "",
  developer: "",
  release_date: "",
  description: "",
};

function App() {
  const [games, setGames] = useState([]);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiStatus, setApiStatus] = useState("Checking...");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    checkAPI();
    fetchGames();
  }, []);

  async function checkAPI() {
    try {
      const response = await fetch(`${API_URL}/api/health`);

      if (!response.ok) {
        throw new Error("API unavailable");
      }

      setApiStatus("Connected");
    } catch {
      setApiStatus("Disconnected");
    }
  }

  async function fetchGames() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/games/`);

      if (!response.ok) {
        throw new Error("Unable to fetch games.");
      }

      const data = await response.json();
      setGames(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim()) {
      setError("Please enter a game title.");
      return;
    }

    const payload = {
      title: formData.title.trim(),
      genre: formData.genre.trim() || null,
      developer: formData.developer.trim() || null,
      release_date: formData.release_date || null,
      description: formData.description.trim() || null,
    };

    setSaving(true);

    try {
      const isEditing = editingId !== null;

      const response = await fetch(
        isEditing
          ? `${API_URL}/api/games/${editingId}`
          : `${API_URL}/api/games/`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.detail || "Unable to save game.");
      }

      await response.json();

      setSuccess(
        isEditing
          ? `Game #${editingId} updated successfully!`
          : "Game added successfully!"
      );

      resetForm();
      await fetchGames();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(game) {
    setEditingId(game.id);

    setFormData({
      title: game.title || "",
      genre: game.genre || "",
      developer: game.developer || "",
      release_date: game.release_date || "",
      description: game.description || "",
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function deleteGame(gameId) {
    const confirmed = window.confirm(
      `Are you sure you want to delete Game ID #${gameId}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(
        `${API_URL}/api/games/${gameId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.detail || "Unable to delete game.");
      }

      setSuccess(`Game #${gameId} deleted successfully!`);

      if (editingId === gameId) {
        resetForm();
      }

      await fetchGames();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-container">

      <aside className="sidebar">
        <div className="logo">
          <span className="logo-icon">G</span>
          <h2>GameTrack</h2>
        </div>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-link active">
            Dashboard
          </a>

          <a href="#library" className="nav-link">
            Game Library
          </a>

          <a href="#add-game" className="nav-link">
            Add Game
          </a>
        </nav>

        <div className="sidebar-footer">
          <p>GameTrack v0.1.0</p>
          <span>Gaming Dashboard</span>
        </div>
      </aside>

      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Manage your gaming library</p>
          </div>

          <div className="api-status">
            <span
              className={`status-dot ${
                apiStatus === "Connected" ? "online" : "offline"
              }`}
            ></span>
            API: {apiStatus}
          </div>
        </header>

        <section className="welcome-section">
          <div>
            <h2>Welcome to GameTrack</h2>
            <p>
              Keep track of your favorite games and manage your gaming
              collection.
            </p>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Games</span>
            <h2>{games.length}</h2>
            <p>Games in your library</p>
          </div>

          <div className="stat-card">
            <span>API Status</span>
            <h2>{apiStatus === "Connected" ? "Online" : "Offline"}</h2>
            <p>Backend connection</p>
          </div>

          <div className="stat-card">
            <span>Database</span>
            <h2>PostgreSQL</h2>
            <p>Persistent storage</p>
          </div>
        </section>

        {error && (
          <div className="message error-message">
            {error}
          </div>
        )}

        {success && (
          <div className="message success-message">
            {success}
          </div>
        )}

        <section className="form-section" id="add-game">
          <div className="section-heading">
            <div>
              <h2>{editingId ? `Edit Game #${editingId}` : "Add a Game"}</h2>
              <p>
                {editingId
                  ? "Update the selected game's information."
                  : "Enter the details of a game to add it to your library."}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="game-form">

            <div className="form-group">
              <label>Game Title *</label>
              <input
                type="text"
                name="title"
                placeholder="Example: God of War Ragnarok"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Genre</label>
                <input
                  type="text"
                  name="genre"
                  placeholder="Action RPG"
                  value={formData.genre}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Developer</label>
                <input
                  type="text"
                  name="developer"
                  placeholder="Santa Monica Studio"
                  value={formData.developer}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Release Date</label>
              <input
                type="date"
                name="release_date"
                value={formData.release_date}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Enter game description..."
                value={formData.description}
                onChange={handleChange}
                rows="4"
              ></textarea>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Game"
                  : "Add Game"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>
        </section>

        <section className="library-section" id="library">

          <div className="section-heading">
            <div>
              <h2>Your Game Library</h2>
              <p>
                {games.length} games saved in your database
              </p>
            </div>

            <button
              className="secondary-button"
              onClick={fetchGames}
              disabled={loading}
            >
              {loading ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loading ? (
            <div className="empty-state">
              Loading your games...
            </div>
          ) : games.length === 0 ? (
            <div className="empty-state">
              <h3>No games found</h3>
              <p>Add your first game using the form above.</p>
            </div>
          ) : (
            <div className="games-grid">

              {games.map((game) => (
                <article className="game-card" key={game.id}>

                  <div className="game-card-header">
                    <span className="game-id">
                      DATABASE ID: #{game.id}
                    </span>

                    <span className="game-genre">
                      {game.genre || "Uncategorized"}
                    </span>
                  </div>

                  <h3>{game.title}</h3>

                  <div className="game-details">
                    <p>
                      <strong>Developer:</strong>{" "}
                      {game.developer || "Not specified"}
                    </p>

                    <p>
                      <strong>Release Date:</strong>{" "}
                      {game.release_date || "Not specified"}
                    </p>
                  </div>

                  {game.description && (
                    <p className="game-description">
                      {game.description}
                    </p>
                  )}

                  <div className="game-actions">
                    <button
                      className="edit-button"
                      onClick={() => startEditing(game)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteGame(game.id)}
                    >
                      Delete
                    </button>
                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

        <footer className="footer">
          <p>GameTrack — Built with React, FastAPI and PostgreSQL</p>
        </footer>

      </main>
    </div>
  );
}

export default App;