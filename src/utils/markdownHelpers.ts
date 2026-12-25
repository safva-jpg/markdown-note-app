export type MarkdownFormat =
  | "bold"
  | "italic"
  | "underline"
  | "strikethrough"
  | "code"
  | "heading"
  | "link"
  | "bullet"
  | "numbered"
  | "quote";

export function applyMarkdownFormat(
  text: string,
  start: number,
  end: number,
  format: MarkdownFormat
) {
  const selectedText = text.slice(start, end);
  const before = text.slice(0, start);
  const after = text.slice(end);

  const formats: Record<
    MarkdownFormat,
    { before: string; after: string }
  > = {
    bold: { before: "**", after: "**" },
    italic: { before: "*", after: "*" },
    underline: { before: "<u>", after: "</u>" },
    strikethrough: { before: "~~", after: "~~" },
    code: { before: "`", after: "`" },
    heading: { before: "## ", after: "" },
    link: { before: "[", after: "](https://example.com)" },
    bullet: { before: "- ", after: "" },
    numbered: { before: "1. ", after: "" },
    quote: { before: "> ", after: "" },
  };

  const { before: prefix, after: suffix } = formats[format];

  const formattedText = `${prefix}${selectedText || "text"}${suffix}`;

  return {
    value: before + formattedText + after,
    selectionStart: start + prefix.length,
    selectionEnd: start + prefix.length + (selectedText || "text").length,
  };
}