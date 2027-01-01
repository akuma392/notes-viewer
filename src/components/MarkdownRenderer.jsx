import { Children, isValidElement, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import { Check, Copy } from "lucide-react";
import { REPO_CONFIG } from "../config/repo";

function getTextContent(children) {
    return Children.toArray(children)
        .map((child) => {
            if (typeof child === "string" || typeof child === "number") {
                return String(child);
            }
            return isValidElement(child) ? getTextContent(child.props.children) : "";
        })
        .join("");
}

function resolveAssetUrl(src) {
    if (!src) return src;
    if (/^https?:\/\//i.test(src)) return src;
    const clean = src.replace(/^\.?\//, "");
    return `https://raw.githubusercontent.com/${REPO_CONFIG.owner}/${REPO_CONFIG.repo}/${REPO_CONFIG.branch}/${clean}`;
}

function MacTerminalBlock({ language, codeText, codeClassName, codeContent, fileLabel }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(codeText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
        } catch {
            setCopied(false);
        }
    };

    return (
        <div className="mac-terminal">
            <div className="mac-terminal-bar">
                <div className="mac-dots" aria-hidden="true">
                    <span className="dot red" />
                    <span className="dot yellow" />
                    <span className="dot green" />
                </div>
                <span className="mac-terminal-title">
                    {fileLabel} — {language || "terminal"}
                </span>
                <button
                    type="button"
                    className="copy-btn"
                    onClick={handleCopy}
                    aria-label="Copy code"
                >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                </button>
            </div>
            <pre className="mac-terminal-body">
                <code className={codeClassName}>{codeContent}</code>
            </pre>
        </div>
    );
}

export function MarkdownRenderer({ content, fileName }) {
    return (
        <div className="markdown-body">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[
                    rehypeSanitize,
                    [rehypeHighlight, { detect: false, ignoreMissing: true }],
                ]}
                urlTransform={(url) => url}
                components={{
                    img({ src, alt, ...props }) {
                        return <img src={resolveAssetUrl(src)} alt={alt || ""} {...props} />;
                    },
                    code({ className, children, ...props }) {
                        const match = /language-(\w+)/.exec(className || "");
                        const rawCode = getTextContent(children).replace(/\n$/, "");
                        const isBlock = Boolean(match) || rawCode.includes("\n");

                        if (!isBlock) {
                            return (
                                <code className="inline-code" {...props}>
                                    {children}
                                </code>
                            );
                        }

                        return (
                            <MacTerminalBlock
                                language={match ? match[1] : "text"}
                                codeText={rawCode}
                                codeClassName={className}
                                codeContent={children}
                                fileLabel={fileName}
                            />
                        );
                    },
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}