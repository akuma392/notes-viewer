import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, GitBranch } from "lucide-react";
import { fetchMarkdownContent, getRawFileUrl } from "../services/githubNotes";
import { REPO_CONFIG } from "../config/repo";
import { MarkdownRenderer } from "../components/MarkdownRenderer";

export function NoteDetailPage() {
    const { "*": encodedPath } = useParams();
    const notePath = decodeURIComponent(encodedPath || "");
    const fileName = notePath.split("/").pop() || "note.md";

    const [markdown, setMarkdown] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!notePath) return;
        let active = true;

        setLoading(true);
        setError("");

        fetchMarkdownContent(notePath)
            .then((text) => {
                if (active) setMarkdown(text);
            })
            .catch((err) => {
                if (active) setError(err.message || "Failed to load note.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [notePath]);

    return (
        <main className="page-main container detail-page">
            <div className="detail-topbar">
                <div className="breadcrumb">
                    <Link to="/notes">Notes</Link>
                    <span>/</span>
                    <span>{notePath}</span>
                </div>

                <Link to="/" className="back-btn">
                    <ArrowLeft size={16} />
                    <span>Back to Notes</span>
                </Link>
            </div>

            <section className="detail-card">
                <div className="detail-header">
                    <div>
                        <h1>{fileName.replace(/\.md$/i, "")}</h1>
                        <div className="detail-meta">
                            <span>
                                <GitBranch size={14} /> branch: {REPO_CONFIG.branch}
                            </span>
                            <a
                                href={`https://github.com/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}/blob/${REPO_CONFIG.branch}/${notePath}`}
                                target="_blank"
                                rel="noreferrer"
                            >
                                View on GitHub <ExternalLink size={13} />
                            </a>
                            <a href={getRawFileUrl(notePath)} target="_blank" rel="noreferrer">
                                Raw MD <ExternalLink size={13} />
                            </a>
                        </div>
                    </div>
                </div>

                {loading && <p className="status-text">Loading Markdown content...</p>}
                {!loading && error && <div className="error-box">{error}</div>}
                {!loading && !error && (
                    <MarkdownRenderer content={markdown} fileName={fileName} />
                )}
            </section>
        </main>
    );
}