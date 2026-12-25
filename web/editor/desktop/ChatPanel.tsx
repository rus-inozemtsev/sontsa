/**
 * @see https://react.dev/reference/react-dom/components/textarea
 * @see https://react.dev/reference/react/useEffectEvent
 * @see https://react.dev/reference/react-dom/flushSync
 * @see https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus
 * @see https://react.dev/reference/react-dom/components/common#handling-focus-events
 * @see https://ui.shadcn.com/docs/components/button
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import {
  type KeyboardEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { ArrowUp, LoaderCircle, SquarePen } from "lucide-react";
import { type ChatPanelProps, getHost } from "@/editor/host";
import type { CanvasUpdate } from "@/editor/chat";
import { ChatAnswer } from "@/editor/desktop/ChatAnswer";
import { ChatInstallHint } from "@/editor/desktop/ChatInstallHint";
import { Button } from "@/editor/components/ui/button";
import { Key } from "@/editor/Key";
import { isCommandHeld } from "@/editor/platform";
import type { Shape } from "@/editor/shapes";
import { CHAT_KEYS } from "@/editor/desktop/shortcuts";
import { useChat } from "@/editor/desktop/useChat";
import { isChatToggleShortcut } from "@/editor/useChatVisibility";
import { getHistoryAction } from "@/editor/useHistory";
import { WithTooltip } from "@/editor/WithTooltip";

/**
 * Renders the chat with Claude next to the canvas.
 *
 * - if Claude Code is not installed — renders the hint about it instead
 * - covers the canvas in a narrow window
 * - keeps the conversation and releases the focus when the chat is hidden
 * - if the user is not signed in — shows a button that starts the sign-in
 * - sends the canvas with a message if it has changed since the last sent picture
 * - sends the message with Enter and shows the answer while it is being written
 * - Command or Control with J — opens the chat and moves the focus to the message, or to the sign-in button
 * - Escape — returns the focus to the canvas
 * - keeps the keyboard events away from the shortcuts of the editor, except for undo, redo and the shortcut of the chat
 */
export function ChatPanel({
  isOpen,
  onAvailabilityChange,
  onOpen,
  shapes,
  getCanvas,
  actions,
}: ChatPanelProps) {
  const chat = useChat(actions);
  const panelRef = useRef<HTMLElement>(null);
  const [text, setText] = useState("");
  const [sentShapes, setSentShapes] = useState<Shape[] | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);

  const isAvailable =
    chat.access !== "unknown" && chat.access !== "not-installed";

  const reportAvailability = useEffectEvent(onAvailabilityChange);

  useEffect(() => {
    reportAvailability(isAvailable);
  }, [isAvailable]);

  useEffect(() => {
    const focused = document.activeElement;
    if (
      !isOpen &&
      focused instanceof HTMLElement &&
      panelRef.current?.contains(focused)
    ) {
      focused.blur();
    }
  }, [isOpen]);

  const handleGlobalKeyDown = useEffectEvent(
    (event: globalThis.KeyboardEvent) => {
      const panel = panelRef.current;
      if (
        !panel ||
        event.code !== "KeyJ" ||
        !isCommandHeld(event) ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      flushSync(onOpen);
      const control =
        panel.querySelector("textarea") ??
        panel.querySelector<HTMLElement>("button:enabled");
      control?.focus();
    },
  );

  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) =>
      handleGlobalKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  if (chat.access === "unknown") {
    return null;
  }
  if (chat.access === "not-installed") {
    return <ChatInstallHint />;
  }

  /** Tells whether the conversation does not contain the current canvas. */
  const isChanged = chat.messages.length === 0 || shapes !== sentShapes;

  const canSend =
    !chat.isAnswering && !chat.isStopped && !isPreparing && text.trim() !== "";

  /**
   * Sends the message.
   *
   * - clears the input
   * - renders the canvas if it has changed
   * - if the canvas cannot be rendered — restores the text and shows a message
   * - sends the text with the change of the canvas
   */
  async function handleSend() {
    if (!canSend) {
      return;
    }
    setText("");
    let canvas: CanvasUpdate | undefined;
    if (isChanged) {
      setIsPreparing(true);
      try {
        canvas = await getCanvas();
        setSentShapes(shapes);
      } catch (error) {
        setText(text);
        await getHost().showError(error, "Failed to send the canvas");
        return;
      } finally {
        setIsPreparing(false);
      }
    }
    chat.send(text.trim(), canvas);
  }

  /** Starts a new chat and shows a message if it fails. */
  async function handleReset() {
    try {
      await chat.reset();
    } catch (error) {
      await getHost().showError(error, "Failed to start a new chat");
    }
  }

  /** Sends the message with Enter and adds a line with Shift+Enter. */
  function handleInputKeyDown(event: KeyboardEvent) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      handleSend();
    }
  }

  const error = chat.error && (
    <p role="alert" className="ui-error">
      {chat.error}
    </p>
  );

  return (
    <aside
      ref={panelRef}
      aria-label="Chat"
      className={`w-sidebar shrink-0 flex-col border-l text-sm max-md:absolute max-md:inset-0 max-md:z-10 max-md:w-full max-md:border-l-0 max-md:bg-surface ${isOpen ? "flex" : "hidden"}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          (document.activeElement as HTMLElement | null)?.blur();
        }
        if (!getHistoryAction(event) && !isChatToggleShortcut(event)) {
          event.stopPropagation();
        }
      }}
    >
      <header className="flex items-center justify-between border-b py-1 pr-1 pl-4">
        <h2 className="font-medium">Chat</h2>
        <WithTooltip label="New chat">
          <Button
            variant="quiet"
            size="icon"
            aria-label="New chat"
            disabled={chat.messages.length === 0}
            onClick={handleReset}
          >
            <SquarePen />
          </Button>
        </WithTooltip>
      </header>
      {chat.access === "ready" ? (
        <>
          <div className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto">
            <div className="flex flex-1 flex-col gap-4 p-4">
              {chat.messages.length === 0 && (
                <div className="m-auto flex max-w-56 flex-col gap-1 text-center text-balance">
                  <p className="font-medium">Claude sees the canvas</p>
                  <p className="text-muted">
                    It can move objects and correct your texts
                  </p>
                </div>
              )}
              {chat.messages.map((message, index) =>
                message.role === "user" ? (
                  <p
                    key={index}
                    className="ml-8 self-end rounded-control bg-hover px-3 py-2 wrap-anywhere whitespace-pre-wrap select-text"
                  >
                    {message.text}
                  </p>
                ) : (
                  <ChatAnswer key={index} text={message.text} />
                ),
              )}
              {chat.isAnswering &&
                chat.messages.slice(-1)[0]?.role === "user" && (
                  <LoaderCircle
                    aria-label="Claude is thinking"
                    className="size-4 animate-spin text-muted"
                  />
                )}
              {chat.isOffline && (
                <p role="status" className="text-muted">
                  No connection to Claude. The chat needs the internet and keeps
                  trying. The canvas works without it.
                </p>
              )}
              {error}
            </div>
          </div>
          <div className="m-3 flex flex-col gap-2 rounded-control border border-field bg-surface p-2 focus-within:border-foreground">
            <textarea
              aria-label="Message"
              placeholder="Ask Claude about the canvas"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={handleInputKeyDown}
              className="field-sizing-content max-h-40 min-h-10 resize-none px-1 outline-none placeholder:text-muted"
            />
            <div className="flex items-center justify-between">
              <Key>{CHAT_KEYS}</Key>
              <WithTooltip label="Send">
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label="Send"
                  disabled={!canSend}
                  className="disabled:bg-selected disabled:text-faint disabled:opacity-100"
                  onClick={handleSend}
                >
                  <ArrowUp />
                </Button>
              </WithTooltip>
            </div>
          </div>
        </>
      ) : (
        <div className="m-auto flex max-w-64 flex-col items-center gap-4 p-4 text-center text-balance">
          <p className="text-muted">
            {chat.access === "signing-in"
              ? "Finish the sign-in in the browser"
              : "Sign in to Claude to discuss your pictures"}
          </p>
          <Button variant="secondary" onClick={chat.signIn}>
            {chat.access === "signing-in" ? "Try again" : "Sign in"}
          </Button>
          {error}
        </div>
      )}
    </aside>
  );
}
