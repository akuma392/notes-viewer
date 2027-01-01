import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw } from "lucide-react";
import { fetchNoteFiles } from "../services/githubNotes";
import { ParticleCanvas } from "../components/ParticleCanvas";
import { NoteCard } from "../components/NoteCard";

const INITIAL_NOTE_LIMIT = 9;

export function HomePage({ theme }) {
    const [notes, setNotes] = useState([]);
    const [query, setQuery] = useState("");
    const [selectedTag, setSelectedTag] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showAllNotes, setShowAllNotes] = useState(false);

    const loadNotes = async (forceRefresh = false) => {
        setLoading(true);
        setError("");
        try {
            const files = await fetchNoteFiles({ forceRefresh });
            setNotes(files);
        } catch (err) {
            setError(err.message || "Unable to load notes.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotes(false);
    }, []);

    const availableTags = useMemo(() => {
        const set = new Set(["All"]);
        notes.forEach((n) => n.tags.forEach((t) => set.add(t)));
        return Array.from(set);
    }, [notes]);

    const filteredNotes = useMemo(() => {
        const q = query.trim().toLowerCase();
        return notes.filter((note) => {
            const matchesTag = selectedTag === "All" || note.tags.includes(selectedTag);
            const matchesQuery =
                !q ||
                note.title.toLowerCase().includes(q) ||
                note.path.toLowerCase().includes(q) ||
                note.tags.some((t) => t.toLowerCase().includes(q));
            return matchesTag && matchesQuery;
        });
    }, [notes, query, selectedTag]);

    const visibleNotes = showAllNotes
        ? filteredNotes
        : filteredNotes.slice(0, INITIAL_NOTE_LIMIT);

    return (
        <main className="page-main">
            <section className="hero-section">
                <ParticleCanvas theme={theme} />
                <div className="container hero-content">
                    <h1>Notes &amp; Markdown Explorer</h1>
                    <p className="hero-subtitle">
                        Browse all Markdown notes fetched directly from your GitHub repository.
                    </p>

                    <div className="search-box-wrap">
                        <Search size={18} className="search-icon" />
                        <input
                            type="search"
                            className="search-input"
                            placeholder="Search notes by title, file name, or topic..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            aria-label="Search notes"
                        />
                    </div>

                    <div className="filter-row">
                        <div className="tag-filters">
                            {availableTags.map((tag) => (
                                <button
                                    key={tag}
                                    type="button"
                                    className={`filter-pill ${selectedTag === tag ? "active" : ""}`}
                                    onClick={() => setSelectedTag(tag)}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            className="refresh-btn"
                            onClick={() => loadNotes(true)}
                            disabled={loading}
                        >
                            <RefreshCw size={14} className={loading ? "spin" : ""} />
                            <span>Refresh</span>
                        </button>
                    </div>
                </div>
            </section>

            <section className="container cards-section">
                {loading && <p className="status-text">Loading notes from GitHub...</p>}
                {!loading && error && <div className="error-box">{error}</div>}

                {!loading && !error && filteredNotes.length === 0 && (
                    <p className="status-text">No matching Markdown files found.</p>
                )}

                {!loading && !error && filteredNotes.length > 0 && (
                    <>
                        <div className="notes-grid">
                            {visibleNotes.map((note) => (
                                <NoteCard key={note.path} note={note} />
                            ))}
                        </div>
                        {filteredNotes.length > INITIAL_NOTE_LIMIT && (
                            <div className="notes-toggle-wrap">
                                <button
                                    type="button"
                                    className="notes-toggle"
                                    onClick={() => setShowAllNotes((showing) => !showing)}
                                >
                                    {showAllNotes ? "Show less" : "See more"}
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>
        </main>
    );
}