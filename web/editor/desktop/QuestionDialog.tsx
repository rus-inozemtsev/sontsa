/**
 * @see https://react.dev/reference/react/useRef
 */
import { useRef } from "react";
import { useStore } from "@/editor/store";
import { Button } from "@/editor/components/ui/button";
import { questionStore } from "@/editor/desktop/question";
import { WindowDialog } from "@/editor/WindowDialog";

/**
 * Renders the question to the user.
 *
 * - passes the pressed button to the question
 * - declines the question when the dialog is closed in another way
 */
export function QuestionDialog() {
  const question = useStore(questionStore);
  const returnFocusRef = useRef<HTMLElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  if (!question) {
    return null;
  }
  const { title, text, confirmLabel, answer } = question;
  return (
    <WindowDialog
      title={title}
      isOpen
      onOpenChange={() => answer(false)}
      returnFocusRef={returnFocusRef}
      initialFocusRef={confirmRef}
      buttons={
        <>
          <Button variant="secondary" onClick={() => answer(false)}>
            Cancel
          </Button>
          <Button
            ref={confirmRef}
            variant="primary"
            onClick={() => answer(true)}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p>{text}</p>
    </WindowDialog>
  );
}
