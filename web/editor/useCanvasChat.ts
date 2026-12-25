/**
 * @see https://react.dev/reference/react/useRef
 */
import { useRef } from "react";
import type { CanvasActions } from "@/editor/canvasTools";
import { type CanvasUpdate, toDataUrl } from "@/editor/chat";
import {
  CLAUDE_LIMITS,
  fromPicture,
  getPictureFrame,
  type PictureFrame,
  toPicture,
} from "@/editor/pictureFrame";
import { renderPng } from "@/editor/png";
import {
  getPosition,
  getText,
  isEditable,
  isTooSmall,
  placeShape,
  type Point,
  replaceText,
  type Shape,
} from "@/editor/shapes";
import type { ShapeStore } from "@/editor/useShapes";

/** Number of the last picture for the chat, its frame and the shapes before the last changes of the chat. */
type ChatMoves = {
  turn: number;
  frame: PictureFrame | null;
  previous: Map<number, Shape>;
  isFinished: boolean;
};

/**
 * Connects the chat to the canvas.
 *
 * - `getCanvas` returns the content of the scene for the chat
 * - `actions` change the texts and move the shapes at the request of the chat
 * - `takeTurn` returns the answer of the chat that made the last change, once
 * - `forgetPicture` makes the chat ask for a new picture before its next change
 */
export function useCanvasChat(
  { shapes, changeShape }: ShapeStore,
  isShapeBusy: (id: number) => boolean,
) {
  const movesRef = useRef<ChatMoves>({
    turn: 0,
    frame: null,
    previous: new Map(),
    isFinished: false,
  });
  const turnRef = useRef<number | null>(null);

  /** Returns the answer of the chat that made the last change, once. */
  function takeTurn() {
    const turn = turnRef.current;
    turnRef.current = null;
    return turn;
  }

  /** Forgets the picture that the chat saw. */
  function forgetPicture() {
    turnRef.current = null;
    movesRef.current = {
      turn: movesRef.current.turn + 1,
      frame: null,
      previous: new Map(),
      isFinished: false,
    };
  }

  /**
   * Returns the content of the scene for the chat.
   *
   * - no shapes — returns null
   * - renders the picture and remembers its frame
   * - lists the shapes in the pixels of the picture, with their positions before the last changes of the chat
   */
  async function getCanvas(): Promise<CanvasUpdate> {
    if (shapes.length === 0) {
      return null;
    }
    const frame = getPictureFrame(shapes, CLAUDE_LIMITS);
    const picture = await toDataUrl(await renderPng(shapes, frame));
    const { turn, previous } = movesRef.current;
    movesRef.current = { turn: turn + 1, frame, previous, isFinished: true };
    const describe = (shape: Shape) => {
      const { start, end } = getPosition(shape);
      return { start: toPicture(frame, start), end: toPicture(frame, end) };
    };
    const objects = shapes.map((shape) => {
      const previousShape = previous.get(shape.id);
      return {
        id: shape.id,
        type: shape.type,
        ...describe(shape),
        text: getText(shape),
        previous: previousShape && describe(previousShape),
      };
    });
    return { picture, objects };
  }

  /**
   * Returns the shape that the chat wants to change and the frame of the picture that the chat saw.
   *
   * - if there is no such shape, the chat has not seen this scene or the user is changing the shape — throws an error
   */
  function getTarget(id: number) {
    const shape = shapes.find((item) => item.id === id);
    if (!shape) {
      throw new Error("There is no object with this id");
    }
    const { frame } = movesRef.current;
    if (!frame) {
      throw new Error("The user has opened another picture");
    }
    if (isShapeBusy(id)) {
      throw new Error("The user is changing this object now");
    }
    return { shape, frame };
  }

  /** Changes a shape so that all changes of the same answer are undone together. */
  function change(id: number, update: (shape: Shape) => Shape) {
    turnRef.current = movesRef.current.turn;
    changeShape(id, update);
  }

  /** Replaces the text of a shape or the label of an arrow. */
  function editText(id: number, text: string) {
    if (!isEditable(getTarget(id).shape)) {
      throw new Error("This object is not a text or an arrow");
    }
    change(id, (shape) =>
      isEditable(shape) ? replaceText(shape, text) : shape,
    );
  }

  /**
   * Moves a shape.
   *
   * - converts the points from the pixels of the last picture
   * - if the shape becomes too small — throws an error
   * - remembers the position before the first change after a message
   * - updates the shape
   */
  function moveObject(id: number, start: Point, end?: Point) {
    const { shape, frame } = getTarget(id);
    const place = (item: Shape) =>
      placeShape(
        item,
        fromPicture(frame, start),
        end && fromPicture(frame, end),
      );
    if (isTooSmall(place(shape), 1)) {
      throw new Error("The object would be too small");
    }
    const moves = movesRef.current;
    if (moves.isFinished) {
      moves.previous = new Map();
      moves.isFinished = false;
    }
    if (!moves.previous.has(id)) {
      moves.previous.set(id, shape);
    }
    change(id, place);
  }

  const actions: CanvasActions = { editText, moveObject };
  return { getCanvas, actions, takeTurn, forgetPicture };
}
