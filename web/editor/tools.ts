/**
 * @see https://lucide.dev/guide/packages/lucide-react
 */
import {
  Circle,
  Minus,
  MousePointer2,
  MoveUpRight,
  Pencil,
  Square,
  Type,
} from "lucide-react";

/** Tools of the canvas with their names and icons, in the order of the buttons. */
export const TOOLS = [
  { tool: "select", label: "Select", Icon: MousePointer2 },
  { tool: "text", label: "Text", Icon: Type },
  { tool: "pen", label: "Pen", Icon: Pencil },
  { tool: "arrow", label: "Arrow", Icon: MoveUpRight },
  { tool: "line", label: "Line", Icon: Minus },
  { tool: "rectangle", label: "Rectangle", Icon: Square },
  { tool: "ellipse", label: "Ellipse", Icon: Circle },
] as const;
