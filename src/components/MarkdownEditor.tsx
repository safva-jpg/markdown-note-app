import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";

import { useNoteStore } from "../store/noteStore";
import { applyMarkdownFormat } from "../utils/markdownHelpers";
import type { MarkdownFormat } from "../utils/markdownHelpers";

interface MarkdownEditorProps {
  noteId: string;
  content: string;
}

function MarkdownEditor({ noteId, content }: MarkdownEditorProps) {
  const updateNote = useNoteStore((state) => state.updateNote);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showPreview, setShowPreview] = useState(true);

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const characterCount = content.length;

  const formatText = (format: MarkdownFormat) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const result = applyMarkdownFormat(
      content,
      textarea.selectionStart,
      textarea.selectionEnd,
      format
    );

    updateNote(noteId, { content: result.value });

    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(
        result.selectionStart,
        result.selectionEnd
      );
    });
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (!(event.ctrlKey || event.metaKey)) return;

    const shortcuts: Record<string, MarkdownFormat> = {
      b: "bold",
      i: "italic",
      u: "underline",
      k: "link",
    };

    const format = shortcuts[event.key.toLowerCase()];

    if (format) {
      event.preventDefault();
      formatText(format);
    }
  };

  const insertTable = () => {
    const table =
      "\n| Column 1 | Column 2 |\n| --- | --- |\n| Data 1 | Data 2 |\n";

    updateNote(noteId, {
      content: content + table,
    });
  };

  const clearEditor = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear this note?"
    );

    if (confirmed) {
      updateNote(noteId, { content: "" });
      textareaRef.current?.focus();
    }
  };

  const toolbar: {
    label: string;
    format: MarkdownFormat;
    title: string;
  }[] = [
    { label: "B", format: "bold", title: "Bold (Ctrl+B)" },
    { label: "I", format: "italic", title: "Italic (Ctrl+I)" },
    { label: "U", format: "underline", title: "Underline (Ctrl+U)" },
    { label: "S", format: "strikethrough", title: "Strikethrough" },
    { label: "H", format: "heading", title: "Heading" },
    { label: "• List", format: "bullet", title: "Bullet List" },
    { label: "1. List", format: "numbered", title: "Numbered List" },
    { label: "Link", format: "link", title: "Link (Ctrl+K)" },
    { label: "Code", format: "code", title: "Inline Code" },
    { label: "Quote", format: "quote", title: "Blockquote" },
  ];

  return (
    <div className="w-full">

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 mb-5">

        {toolbar.map((item) => (
          <button
            key={item.format}
            type="button"
            title={item.title}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => formatText(item.format)}
            className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 text-sm font-semibold transition"
          >
            {item.label}
          </button>
        ))}

        <button
          type="button"
          onClick={insertTable}
          className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-blue-100 text-slate-700 text-sm"
        >
          Table
        </button>

        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className="px-3 py-2 rounded-lg bg-blue-100 text-blue-700 text-sm"
        >
          {showPreview ? "Hide Preview" : "Show Preview"}
        </button>

        <button
          type="button"
          onClick={clearEditor}
          className="px-3 py-2 rounded-lg bg-red-100 text-red-600 text-sm"
        >
          Clear
        </button>

      </div>

      {/* Editor and Preview */}
      <div
        className={`grid gap-5 ${
          showPreview
            ? "grid-cols-1 lg:grid-cols-2"
            : "grid-cols-1"
        }`}
      >

        {/* Markdown Input */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-slate-700">
              Markdown Editor
            </h3>

            <span className="text-xs text-slate-400">
              Write Markdown here
            </span>
          </div>

          <textarea
            ref={textareaRef}
            value={content}
            onChange={(event) =>
              updateNote(noteId, {
                content: event.target.value,
              })
            }
            onKeyDown={handleKeyDown}
            placeholder="Start writing in Markdown...

# My Heading

**Bold text**

*Italic text*

- First item
- Second item

[Visit website](https://example.com)"
            spellCheck
            className="w-full min-h-[400px] p-5 rounded-xl border border-slate-200 outline-none focus:border-blue-500 resize-y leading-7 text-slate-700 bg-white font-mono text-sm"
          />

          <div className="flex justify-between mt-3 text-xs text-slate-500">
            <span>{wordCount} words</span>
            <span>{characterCount} characters</span>
          </div>
        </div>

        {/* Live Preview */}
        {showPreview && (
          <div>
            <h3 className="font-semibold text-slate-700 mb-3">
              Live Preview
            </h3>

            <div className="min-h-[400px] p-5 rounded-xl border border-slate-200 bg-slate-50 overflow-auto">
              <div className="markdown-preview text-slate-800 leading-7 break-words">
                {content.trim() ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeSanitize]}
                    components={{
                      h1: ({ children }) => (
                        <h1 className="text-3xl font-bold my-4">
                          {children}
                        </h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="text-2xl font-bold my-4">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-xl font-bold my-3">
                          {children}
                        </h3>
                      ),
                      p: ({ children }) => (
                        <p className="my-3">{children}</p>
                      ),
                      ul: ({ children }) => (
                        <ul className="list-disc pl-6 my-3">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="list-decimal pl-6 my-3">
                          {children}
                        </ol>
                      ),
                      blockquote: ({ children }) => (
                        <blockquote className="border-l-4 border-blue-400 pl-4 italic my-4">
                          {children}
                        </blockquote>
                      ),
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 underline"
                        >
                          {children}
                        </a>
                      ),
                      code: ({ children }) => (
                        <code className="bg-slate-200 rounded px-1 py-0.5 text-sm">
                          {children}
                        </code>
                      ),
                      pre: ({ children }) => (
                        <pre className="bg-slate-900 text-white p-4 rounded-lg overflow-auto my-4">
                          {children}
                        </pre>
                      ),
                      table: ({ children }) => (
                        <div className="overflow-x-auto my-4">
                          <table className="border-collapse border border-slate-300 w-full">
                            {children}
                          </table>
                        </div>
                      ),
                      th: ({ children }) => (
                        <th className="border border-slate-300 p-2 bg-slate-200">
                          {children}
                        </th>
                      ),
                      td: ({ children }) => (
                        <td className="border border-slate-300 p-2">
                          {children}
                        </td>
                      ),
                    }}
                  >
                    {content}
                  </ReactMarkdown>
                ) : (
                  <p className="text-slate-400">
                    Your live preview will appear here...
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

      </div>

      <p className="text-xs text-slate-400 mt-5">
        💾 Notes are automatically saved in your browser.
        Shortcuts: Ctrl+B, Ctrl+I, Ctrl+U, Ctrl+K.
      </p>

    </div>
  );
}

export default MarkdownEditor;