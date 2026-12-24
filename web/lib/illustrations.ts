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
  /** Feather. */
  light: [
    ".........ooo.",
    ".......oo..oo",
    "......o...o.o",
    ".....o...o..o",
    "....o...X..o.",
    "...o...X...o.",
    "...o..X..oo..",
    "...o.X..o....",
    "...oX.oo.....",
    "...Xoo.......",
    "..X..........",
    ".X...........",
    "X............",
  ],
  /** Lightning bolt with traces of speed. */
  fast: [
    ".......XXXX..",
    "......XXXX...",
    "oooo..XXX....",
    ".....XXX.....",
    "....XXXX.....",
    "oo..XXXXXXX..",
    "....XXXXXX...",
    "......XXX....",
    "ooo...XX.....",
    ".....XX......",
    ".....X.......",
    "....X........",
    ".............",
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
};

/** Name of a picture. */
export type IllustrationName = keyof typeof ILLUSTRATIONS;
