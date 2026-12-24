import { createStore } from "@/editor/store";

/** Question to the user and the function that receives the answer. */
type Question = {
  title: string;
  text: string;
  confirmLabel: string;
  answer: (isConfirmed: boolean) => void;
};

/** Question that is shown now. */
export const questionStore = createStore<Question | null>(null);

/**
 * Asks the user a question.
 *
 * - declines the question that is already shown
 * - shows the question and waits for the answer
 * - hides the question and returns the answer
 */
export function ask(content: Omit<Question, "answer">) {
  questionStore.get()?.answer(false);
  return new Promise<boolean>((resolve) => {
    questionStore.set({
      ...content,
      answer: (isConfirmed) => {
        questionStore.set(null);
        resolve(isConfirmed);
      },
    });
  });
}
