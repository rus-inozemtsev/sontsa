/** Number of rows and columns in a pattern. */
export const GRID = 13;

/**
 * Pictures of the advantages of the product as cross-stitch patterns.
 *
 * - the letter X marks a cross of the main color
 * - the letter o marks a cross of the outline
 * - a dot marks an empty cell
 */
export const ILLUSTRATIONS = {
  /** Command sign from the keyboard. */
  keyboard: [
    ".ooo.....ooo.",
    "o...o...o...o",
    "o...o...o...o",
    "o...o...o...o",
    ".ooooooooooo.",
    "....oXXXo....",
    "....oX.Xo....",
    "....oXXXo....",
    ".ooooooooooo.",
    "o...o...o...o",
    "o...o...o...o",
    "o...o...o...o",
    ".ooo.....ooo.",
  ],
  /** Speech bubble with a spark. */
  ai: [
    ".ooooooooooo.",
    "o...........o",
    "o.....X.....o",
    "o.....X.....o",
    "o....XXX....o",
    "o..XXXXXXX..o",
    "o....XXX....o",
    "o.....X.....o",
    "o.....X.....o",
    "o...........o",
    ".oo.oooooooo.",
    ".o.o.........",
    ".oo..........",
  ],
  /** Arrow that leaves a frame. */
  sharing: [
    "........XXXXX",
    "oooooo.....XX",
    "o.........X.X",
    "o........X..X",
    "o.......X...X",
    "o......X.....",
    "o.....X.....o",
    "o...........o",
    "o...........o",
    "o...........o",
    "o...........o",
    "o...........o",
    "ooooooooooooo",
  ],
  /** Computer and phone with the same content. */
  devices: [
    ".............",
    "ooooooooooo..",
    "o.........o..",
    "o.XXXXX...o..",
    "o.......ooooo",
    "o.XXX...o...o",
    "o.......o.X.o",
    "o.XXXXX.o.X.o",
    "o.......o.X.o",
    "ooooooooo...o",
    "........o...o",
    "ooooooo.ooooo",
    ".............",
  ],
  /** Brackets of a program. */
  code: [
    ".............",
    ".............",
    ".......X.....",
    "..oo...X.oo..",
    ".oo....X..oo.",
    "oo....X....oo",
    "o.....X.....o",
    "oo....X....oo",
    ".oo..X....oo.",
    "..oo.X...oo..",
    ".....X.......",
    ".............",
    ".............",
  ],
  /** Stopwatch. */
  lightness: [
    ".....ooo.....",
    "......o......",
    "....ooooo..o.",
    "..oo.....oo..",
    ".o.........o.",
    ".o....X....o.",
    "o.....X.....o",
    "o.....X.....o",
    "o.....XXX...o",
    ".o.........o.",
    ".o.........o.",
    "..oo.....oo..",
    "....ooooo....",
  ],
};

/** Name of a picture. */
export type IllustrationName = keyof typeof ILLUSTRATIONS;
