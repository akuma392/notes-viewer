import { REPO_CONFIG } from "../config/repo";

const TREE_CACHE_KEY = `gh_tree_${REPO_CONFIG.owner}_${REPO_CONFIG.repo}_${REPO_CONFIG.branch}`;

function formatTitle(path) {
    const fileName = path.split("/").pop() || path;
    return fileName
        .replace(/\.md$/i, "")
        .replace(/[-_]+/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function inferTags(path) {
    const lower = path.toLowerCase();
    const tags = [];
    if (lower.includes("dsa") || lower.includes("algo") || lower.includes("tree")) tags.push("DSA");
    if (lower.includes("react") || lower.includes("hook")) tags.push("React");
    if (lower.includes("js") || lower.includes("javascript") || lower.includes("node")) tags.push("JavaScript");
    if (lower.includes("system") || lower.includes("design") || lower.includes("arch")) tags.push("System Design");
    if (lower.includes("git")) tags.push("Git");
    if (tags.length === 0) {
        const parts = path.split("/");
        if (parts.length > 1) tags.push(parts[0]);
        else tags.push("Markdown");
    }
    return tags.slice(0, 2);
}

export function getRawFileUrl(path) {
    const cleanPath = path.replace(/^\/+/, "");
    return `https://raw.githubusercontent.com/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}/${REPO_CONFIG.branch}/${cleanPath}`;
}

export async function fetchNoteFiles({ forceRefresh = false } = {}) {
    if (!forceRefresh) {
        try {
            const cached = sessionStorage.getItem(TREE_CACHE_KEY);
            if (cached) {
                const parsed = JSON.parse(cached);
                if (Date.now() - parsed.timestamp < REPO_CONFIG.cacheTtlMs) {
                    return parsed.items;
                }
            }
        } catch {
            // Ignore storage errors
        }
    }

    const url = `https://api.github.com/repos/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}/git/trees/${REPO_CONFIG.branch}?recursive=1`;
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`GitHub API error (${res.status}). Check repo visibility or rate limits.`);
    }

    const data = await res.json();
    const items = (data.tree || [])
        .filter((entry) => entry.type === "blob" && entry.path.toLowerCase().endsWith(".md"))
        .map((entry) => ({
            path: entry.path,
            fileName: entry.path.split("/").pop(),
            title: formatTitle(entry.path),
            sizeKb: entry.size ? Math.max(1, Math.round(entry.size / 1024)) : null,
            tags: inferTags(entry.path),
            rawUrl: getRawFileUrl(entry.path),
        }));

    try {
        sessionStorage.setItem(
            TREE_CACHE_KEY,
            JSON.stringify({ timestamp: Date.now(), items })
        );
    } catch {
        // Ignore storage quota errors
    }

    return items;
}

export async function fetchMarkdownContent(path) {
    const res = await fetch(getRawFileUrl(path));
    if (!res.ok) {
        throw new Error(`Failed to fetch ${path} (${res.status})`);
    }
    return res.text();
}