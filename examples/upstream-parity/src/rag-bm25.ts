import { z } from "zod";
import { tool, type Tool } from "@smolagents-ts/core";
import type { RetrievalDocument } from "@smolagents-ts/retrieval";

/**
 * A recreation of examples/rag.py.
 *
 * Upstream builds a lexical retriever in user space: it loads the m-ric/huggingface_doc dataset,
 * splits the transformers documentation into 500-character chunks, wraps a LangChain
 * BM25Retriever(k=10) in a `retriever` tool and runs a CodeAgent with a live
 * InferenceClientModel. This port has no LangChain, no HF datasets dependency and no live model,
 * so the three substitutions are:
 *
 * - the dataset: six fixed passages about transformer training, written for this recreation
 *   instead of downloaded chunks (upstream's passages are also plain text; the retrievable facts
 *   are the ones the two questions below ask about);
 * - the retriever: BM25 is reimplemented in this file, in user space, with term frequency,
 *   document frequency, idf, length normalisation and top-k, the same scoring family LangChain's
 *   BM25Retriever wraps (Okapi BM25, k1=1.5, b=0.75, top-k=2 instead of 10 because the corpus is
 *   six passages);
 * - the model: the scripted transcript in test/rag-bm25.test.ts replays the code turns a model
 *   produced for these questions, so the loop, the tool and the executor all run for real.
 *
 * The tool contract is kept: name `retriever`, one string `query` input, and an output of
 * "Retrieved documents:" followed by one numbered block per passage.
 */

const TOKEN = /[\p{L}\p{N}]+/gu;

/**
 * Lowercased alphanumeric runs. The tokenizer is this recreation's choice: it keeps "forward"
 * in "forward-pass" and drops punctuation. Upstream delegates to LangChain's default BM25
 * preprocessor, which this port does not vendor.
 */
export function tokenize(text: string): string[] {
  return text.toLowerCase().match(TOKEN) ?? [];
}

/** The passages upstream would have loaded; the two questions below are answerable from them. */
export const PASSAGES: readonly RetrievalDocument[] = [
  {
    id: "passage-backward-pass",
    text:
      "The backward pass is usually about twice as expensive as the forward pass, because it " +
      "recomputes activations and applies the chain rule through every layer; in a transformer " +
      "training step, backpropagation is the slower of the two passes.",
  },
  {
    id: "passage-forward-pass",
    text:
      "The forward pass runs the input through each transformer layer to produce logits and the " +
      "loss; for inference it is the only pass required, and its cost is what KV caching reduces.",
  },
  {
    id: "passage-optimizer-step",
    text:
      "After the backward pass, the optimizer updates the weights from the accumulated gradients; " +
      "AdamW is the default optimizer for transformer training and applies weight decay separately " +
      "from the gradient step.",
  },
  {
    id: "passage-learning-rate",
    text:
      "A learning rate schedule with warmup and cosine decay is standard for transformer training, " +
      "and the peak learning rate depends on the batch size chosen for the run.",
  },
  {
    id: "passage-gradient-accumulation",
    text:
      "Gradient accumulation increases the effective batch size when memory limits the per-device " +
      "batch; the optimizer only steps once per accumulated batch.",
  },
  {
    id: "passage-mixed-precision",
    text:
      "Mixed precision training keeps master weights in float32 while the forward and backward " +
      "computation runs in bfloat16, which saves memory and speeds up the matrix multiplies.",
  },
];

export interface Bm25Options {
  /** Term-frequency saturation. Defaults to 1.5, the Okapi default. */
  readonly k1?: number;
  /** Length-normalisation strength. Defaults to 0.75, the Okapi default. */
  readonly b?: number;
  /** Passages per search. Defaults to 2. */
  readonly k?: number;
}

export interface Bm25Hit {
  readonly document: RetrievalDocument;
  readonly score: number;
}

/**
 * Okapi BM25 over a small, fixed corpus. The formula is the standard one: a query term's idf
 * (always positive, the Lucene form) times its saturated, length-normalised term frequency,
 * summed over the query; ties break by passage id so the order is deterministic.
 */
export class Bm25Index {
  private readonly documents: readonly RetrievalDocument[];
  private readonly documentTokens: readonly (readonly string[])[];
  private readonly documentFrequency = new Map<string, number>();
  private readonly averageLength: number;
  private readonly k1: number;
  private readonly b: number;
  private readonly k: number;

  constructor(documents: readonly RetrievalDocument[], options: Bm25Options = {}) {
    this.documents = documents;
    this.documentTokens = documents.map((document) => tokenize(document.text));
    let total = 0;
    for (const tokens of this.documentTokens) {
      total += tokens.length;
      for (const term of new Set(tokens)) {
        this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1);
      }
    }
    this.averageLength = documents.length === 0 ? 0 : total / documents.length;
    this.k1 = options.k1 ?? 1.5;
    this.b = options.b ?? 0.75;
    this.k = options.k ?? 2;
  }

  /** Inverse document frequency, in the positive Lucene form: ln(1 + (N - df + 0.5) / (df + 0.5)). */
  private idf(term: string): number {
    const frequency = this.documentFrequency.get(term) ?? 0;
    return Math.log(1 + (this.documents.length - frequency + 0.5) / (frequency + 0.5));
  }

  /** The best `k` passages for `query`, best first. A passage that shares no query term scores 0. */
  search(query: string, k: number = this.k): readonly Bm25Hit[] {
    const terms = tokenize(query);
    const scored = this.documents.map((document, index) => {
      const tokens = this.documentTokens[index] ?? [];
      const frequencies = new Map<string, number>();
      for (const token of tokens) frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
      const lengthNorm = this.averageLength === 0 ? 0 : tokens.length / this.averageLength;
      let score = 0;
      for (const term of terms) {
        const frequency = frequencies.get(term) ?? 0;
        if (frequency === 0) continue;
        const denominator = frequency + this.k1 * (1 - this.b + this.b * lengthNorm);
        score += this.idf(term) * ((frequency * (this.k1 + 1)) / denominator);
      }
      return { document, score };
    });
    scored.sort(
      (left, right) =>
        right.score - left.score ||
        (left.document.id < right.document.id ? -1 : left.document.id > right.document.id ? 1 : 0),
    );
    return scored.slice(0, Math.max(0, k));
  }
}

/** The tool output upstream returns: one numbered block per retrieved passage. */
export function formatRetrieval(hits: readonly Bm25Hit[]): string {
  return (
    "\nRetrieved documents:\n" +
    hits
      .map((hit, index) => "\n\n===== Document " + String(index) + " =====\n" + hit.document.text)
      .join("")
  );
}

/** Builds the upstream tool around a BM25 index; defaults to the fixed passages above. */
export function retrieverTool(index: Bm25Index = new Bm25Index(PASSAGES)): Tool {
  return tool({
    name: "retriever",
    description:
      "Uses lexical search to retrieve the parts of transformers documentation that could be most relevant to answer your query.",
    inputSchema: z.object({
      query: z
        .string()
        .describe(
          "The query to perform. This should be lexically close to your target documents. Use the affirmative form rather than a question.",
        ),
    }),
    idempotent: true,
    execute: ({ query }) => formatRetrieval(index.search(query)),
  });
}

/** One question the scripted run asks, with the passage its retrieval must surface first. */
export interface RagQuestion {
  readonly id: string;
  readonly question: string;
  /** The lexically close form the tool description asks for, so BM25 has words to match. */
  readonly query: string;
  readonly expectedPassageId: string;
  readonly expectedPhrase: string;
}

/**
 * The two questions the scripted run asks. The first is upstream's own question; the second
 * is a follow-up the same passages answer, which is what makes the run retrieve twice.
 */
export const QUESTIONS: readonly RagQuestion[] = [
  {
    id: "slower-pass",
    question:
      "For a transformers model training, which is slower, the forward or the backward pass?",
    query: "transformers model training slower forward backward pass",
    expectedPassageId: "passage-backward-pass",
    expectedPhrase: "The backward pass is usually about twice as expensive as the forward pass",
  },
  {
    id: "optimizer",
    question: "After the backward pass, how are the transformer weights updated?",
    query: "after backward pass optimizer updates transformer weights",
    expectedPassageId: "passage-optimizer-step",
    expectedPhrase: "the optimizer updates the weights from the accumulated gradients",
  },
];

/** The text of a tool answer before the second passage starts, for asserting the top hit. */
export function firstDocumentBlock(answer: string): string {
  return answer.split("===== Document 1 =====")[0] ?? answer;
}
