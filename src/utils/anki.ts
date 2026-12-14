import { QuestionType, type Question } from "~/generated/graphql";

export type AnkiExportOptions = {
  /**
   * Name of the Anki deck.
   */
  deckName: string;
  /**
   * Public link back to the blog post.
   */
  blogUrl: string;
};

/**
 * Escapes HTML special characters.
 *
 * @param value - raw text
 * @returns escaped text
 */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Escapes an HTML field and keeps it on one TSV line.
 *
 * @param value - raw text
 * @returns escaped single-line HTML
 */
function htmlField(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br>").replace(/\t/g, " ");
}

/**
 * Builds an Anki-importable TSV for stored questions.
 *
 * @param questions - questions to export
 * @param options - deck name and blog link
 * @returns TSV content
 */
export function buildAnkiTsv(questions: Question[], options: AnkiExportOptions): string {
  const deckName = options.deckName.replace(/[\r\n\t]+/g, " ").trim() || "Sun Quiz";
  const header = [
    "#separator:tab",
    "#html:true",
    "#notetype:Basic",
    `#deck:${deckName}`,
    "#columns:GUID\tFront\tBack",
    "#guid column:1",
  ].join("\n");

  const rows = questions.map((question) => {
    const frontParts = [`<div>${htmlField(question.stem)}</div>`];
    if (question.type === QuestionType.Mcq && question.options?.length) {
      const optionItems = question.options
        .map((option) => `<li>${htmlField(option)}</li>`)
        .join("");
      frontParts.push(`<ol>${optionItems}</ol>`);
    }
    const front = frontParts.join("");

    const backParts = [`<div><strong>${htmlField(question.answer)}</strong></div>`];
    if (question.explanation) {
      backParts.push(`<div>${htmlField(question.explanation)}</div>`);
    }
    const href = escapeHtml(options.blogUrl);
    backParts.push(`<div><a href="${href}">${escapeHtml(options.blogUrl)}</a></div>`);
    const back = backParts.join("");

    return `${question.id}\t${front}\t${back}`;
  });

  return `${[header, ...rows].join("\n")}\n`;
}

/**
 * Triggers a browser download for an Anki TSV file.
 *
 * @param filename - download filename
 * @param tsv - TSV content
 */
export function downloadAnkiTsv(filename: string, tsv: string): void {
  const blob = new Blob([tsv], { type: "text/tab-separated-values;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
