import { NavLink, Link } from "react-router-dom";
import { Home, BookOpen, Sun, Moon, Github } from "lucide-react";
import { REPO_CONFIG } from "../config/repo";

export function Header({ theme, onToggleTheme }) {
    return (
        <header className="site-header">
            <div className="container header-inner">
                <div className="header-left">
                    <Link to="/" className="brand-link">
                        <Github size={20} />
                        <span>
                            <strong>{REPO_CONFIG.owner}</strong> / {REPO_CONFIG.repo}
                        </span>
                    </Link>

                    <nav className="nav-links" aria-label="Primary">
                        <NavLink
                            to="/"
                            end
                            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                        >
                            <Home size={16} />
                            <span>Home</span>
                        </NavLink>
                        <NavLink
                            to="/notes"
                            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                        >
                            <BookOpen size={16} />
                            <span>Notes</span>
                        </NavLink>
                    </nav>
                </div>

                <div className="header-actions">
                    <button
                        type="button"
                        className="icon-btn"
                        onClick={onToggleTheme}
                        aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
                        title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
                    >
                        {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
                    </button>

                    <a
                        href={`https://github.com/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}`}
                        target="_blank"
                        rel="noreferrer"
                        className="icon-btn"
                        aria-label="Open repository on GitHub"
                        title="Open on GitHub"
                    >
                        <Github size={17} />
                    </a>
                </div>
            </div>
        </header>
    );
}