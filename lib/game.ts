export type Player = "X" | "O";
export type CellValue = Player | null;
export type Board = CellValue[];

export const EMPTY_BOARD: Board = Array(9).fill(null);

export const WIN_LINES: number[][] = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
];

export interface GameResult {
    winner: Player | null;
    line: number[] | null;
    isDraw: boolean;
    isOver: boolean;
}

/** Evaluate the current board and return winner / draw information. */
export function evaluateBoard(board: Board): GameResult {
    for (const line of WIN_LINES) {
        const [a, b, c] = line;
        const mark = board[a];
        if (mark && mark === board[b] && mark === board[c]) {
            return { winner: mark, line, isDraw: false, isOver: true };
        }
    }

    const isFull = board.every((cell) => cell !== null);
    return { winner: null, line: null, isDraw: isFull, isOver: isFull };
}

export interface Scores {
    X: number;
    O: number;
    draws: number;
}

export const INITIAL_SCORES: Scores = { X: 0, O: 0, draws: 0 };
