import { QuestionType, type Question } from "~/generated/graphql";
import { buildAnkiTsv } from "~/utils/anki";

/**
 * Builds a stored question for export tests.
 */
function makeQuestion(overrides: Partial<Question> & { id: string }): Question {
  return {
    type: QuestionType.Fill,
    stem: "Stem",
    answer: "Answer",
    explanation: null,
    options: null,
    remoteObject: [],
    createdAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("buildAnkiTsv", () => {
  it("writes Anki headers and escaped question rows", () => {
    const questions = [
      makeQuestion({
        id: "q-mcq",
        type: QuestionType.Mcq,
        stem: 'What is <this> "thing"?',
        options: ["A & B", "C", "D", "E"],
        answer: "C",
        explanation: "Line one\nLine two",
      }),
      makeQuestion({
        id: "q-fill",
        stem: "Fill ____",
        answer: "blank",
        explanation: "Why\there",
      }),
    ];

    const tsv = buildAnkiTsv(questions, {
      deckName: "Kant\tDeck",
      blogUrl: "https://sun.example/blog/1?x=1&y=2",
    });
    const lines = tsv.trimEnd().split("\n");

    expect(lines.slice(0, 6)).toEqual([
      "#separator:tab",
      "#html:true",
      "#notetype:Basic",
      "#deck:Kant Deck",
      "#columns:GUID\tFront\tBack",
      "#guid column:1",
    ]);
    expect(lines).toHaveLength(8);

    const mcqLine = lines[6];
    expect(mcqLine.startsWith("q-mcq\t")).toBe(true);
    expect(mcqLine.split("\t")).toHaveLength(3);
    expect(mcqLine).toContain(
      "<div>What is &lt;this&gt; &quot;thing&quot;?</div><ol><li>A &amp; B</li><li>C</li><li>D</li><li>E</li></ol>",
    );
    expect(mcqLine).toContain("<strong>C</strong>");
    expect(mcqLine).toContain("Line one<br>Line two");
    expect(mcqLine).toContain(
      '<a href="https://sun.example/blog/1?x=1&amp;y=2">https://sun.example/blog/1?x=1&amp;y=2</a>',
    );

    const fillLine = lines[7];
    expect(fillLine.startsWith("q-fill\t")).toBe(true);
    expect(fillLine).toContain("Why here");
  });
});
