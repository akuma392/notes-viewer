import { Link } from "react-router-dom";
import { ArrowRight, FileText } from "lucide-react";

export function NoteCard({ note }) {
    const encodedPath = encodeURIComponent(note.path);

    return (
        <article className="note-card">
            <div className="note-card-top">
                <span className="note-file-badge">
                    <FileText size={14} />
                    {note.fileName}
                </span>
                {note.sizeKb ? <span className="note-meta">{note.sizeKb} KB</span> : null}
            </div>

            <h2 className="note-card-title">{note.title}</h2>
            <p className="note-card-path">{note.path}</p>

            <div className="note-tags">
                {note.tags.map((tag) => (
                    <span key={tag} className="tag-pill">
                        {tag}
                    </span>
                ))}
            </div>

            <div className="note-card-footer">
                <Link to={`/notes/${encodedPath}`} className="see-more-btn">
                    <span>See More</span>
                    <ArrowRight size={15} />
                </Link>
            </div>
        </article>
    );
}