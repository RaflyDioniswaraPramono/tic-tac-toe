"use client";

import { useEffect, useMemo, useState } from "react";
import { Board, INITIAL_SCORES, Player, Scores, evaluateBoard } from "@/lib/game";
import { MARK_THEMES, getTheme } from "@/lib/themes";

const freshBoard = (): Board => Array(9).fill(null);
const other = (p: Player): Player => (p === "X" ? "O" : "X");

const STORAGE_KEY = "tictactoe:save";

interface SavedState {
    board: Board;
    starter: Player;
    scores: Scores;
    themeId: string;
}

function loadSaved(): SavedState | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw) as SavedState;
        if (!Array.isArray(data.board) || data.board.length !== 9) return null;
        return data;
    } catch {
        return null;
    }
}

export default function TicTacToe() {
    const [board, setBoard] = useState<Board>(freshBoard);
    const [starter, setStarter] = useState<Player>("X");
    const [scores, setScores] = useState<Scores>(INITIAL_SCORES);
    const [themeId, setThemeId] = useState<string>("classic");
    const [hydrated, setHydrated] = useState(false);

    const theme = getTheme(themeId);
    const result = useMemo(() => evaluateBoard(board), [board]);
    const moves = board.filter(Boolean).length;
    const currentPlayer: Player = moves % 2 === 0 ? starter : other(starter);

    // Tally the score exactly once when a round finishes.
    useEffect(() => {
        if (!result.isOver) return;
        setScores((s) => {
            if (result.winner === "X") return { ...s, X: s.X + 1 };
            if (result.winner === "O") return { ...s, O: s.O + 1 };
            return { ...s, draws: s.draws + 1 };
        });
    }, [result.isOver, result.winner]);

    // Restore saved game (scores, icons, progress) once on mount.
    useEffect(() => {
        const saved = loadSaved();
        if (saved) {
            setBoard(saved.board);
            setStarter(saved.starter === "O" ? "O" : "X");
            setScores(saved.scores ?? INITIAL_SCORES);
            setThemeId(saved.themeId ?? "classic");
        }
        setHydrated(true);
    }, []);

    // Persist the whole game state so a reload keeps everything.
    useEffect(() => {
        if (!hydrated) return;
        const payload: SavedState = { board, starter, scores, themeId };
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } catch {
            /* storage unavailable — ignore */
        }
    }, [hydrated, board, starter, scores, themeId]);

    function handleClick(index: number) {
        if (board[index] || result.isOver) return;
        const next = board.slice();
        next[index] = currentPlayer;
        setBoard(next);
    }

    function newGame() {
        setBoard(freshBoard());
        setStarter((s) => other(s));
    }

    function resetScores() {
        try {
            window.localStorage.removeItem(STORAGE_KEY);
        } catch {
            /* storage unavailable — ignore */
        }
        setScores(INITIAL_SCORES);
        setBoard(freshBoard());
        setStarter("X");
        setThemeId("classic");
    }

    const status = result.isOver ? (result.isDraw ? "It's a draw!" : `${theme[result.winner as Player]} wins`) : `${theme[currentPlayer]} turn`;

    const statusTone = result.isOver ? (result.isDraw ? "draw" : "win") : "live";

    return (
        <main className="game-shell">
            <header className="text-center">
                <h1 className="title">Tic-Tac-Toe</h1>
            </header>

            <div className="game-layout">
                {/* GRID 1 — info & settings */}
                <div className="col-side">
                    <section className="panel">
                        <h2 className="panel-title">Score Board</h2>
                        <div className="scoreboard" aria-label="Scoreboard">
                            <ScoreCard label="Player" value={scores.X} icon={theme.X} tone="x" />
                            <ScoreCard label="Draws" value={scores.draws} icon="=" tone="draw" />
                            <ScoreCard label="Player" value={scores.O} icon={theme.O} tone="o" />
                        </div>
                    </section>

                    <section className="panel">
                        <h2 className="panel-title">Game Setting</h2>
                        <div className="controls">
                            <button type="button" className="btn btn-primary" onClick={newGame}>
                                New Game
                            </button>
                            <button type="button" className="btn btn-ghost" onClick={resetScores}>
                                Reset Scores
                            </button>
                        </div>
                    </section>

                    <section className="panel">
                        <h2 className="panel-title">Board Icons</h2>
                        <div className="theme-options" aria-label="Choose icon set">
                            {MARK_THEMES.map((t) => (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setThemeId(t.id)}
                                    title={t.label}
                                    className={`theme-chip ${themeId === t.id ? "theme-chip-active" : ""}`}
                                >
                                    <span className="theme-icon">{t.X}</span>
                                    <span className="theme-icon">{t.O}</span>
                                </button>
                            ))}
                        </div>
                    </section>
                </div>

                {/* GRID 2 — turn card + board (same width) */}
                <div className="col-main">
                    <div className="play-area">
                        <div className={`status status-${statusTone}`} role="status" aria-live="polite">
                            {status}
                        </div>

                        <div className="board" role="grid" aria-label="Tic tac toe board">
                            {board.map((cell, i) => {
                                const isWinning = result.line?.includes(i) ?? false;
                                return (
                                    <button
                                        key={i}
                                        role="gridcell"
                                        type="button"
                                        onClick={() => handleClick(i)}
                                        disabled={!!cell || result.isOver}
                                        aria-label={`Cell ${i + 1}${cell ? `, ${cell}` : ", empty"}`}
                                        className={[
                                            "cell",
                                            cell === "X" ? "cell-x" : "",
                                            cell === "O" ? "cell-o" : "",
                                            isWinning ? "cell-win" : "",
                                            !cell && !result.isOver ? "cell-open" : "",
                                        ]
                                            .filter(Boolean)
                                            .join(" ")}
                                    >
                                        {cell && (
                                            <span className="mark-pop" data-win={isWinning}>
                                                {theme[cell]}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}

function ScoreCard({ label, value, icon, tone }: { label: string; value: number; icon: string; tone: "x" | "o" | "draw" }) {
    return (
        <div className={`score-card score-${tone}`}>
            <div className="score-label">
                {label}
                <span className="score-mark">{icon}</span>
            </div>
            <div className="score-value">{value}</div>
        </div>
    );
}
