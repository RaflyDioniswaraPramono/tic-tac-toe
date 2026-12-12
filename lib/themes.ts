export interface MarkTheme {
    id: string;
    label: string;
    X: string;
    O: string;
}

/** Pairs of icons used to render the two players. X always goes first. */
export const MARK_THEMES: MarkTheme[] = [
    { id: "classic", label: "Classic", X: "✕", O: "◯" },
    { id: "arcade", label: "Arcade", X: "⚡", O: "🔥" },
    { id: "space", label: "Space", X: "🚀", O: "🛸" },
    { id: "ocean", label: "Ocean", X: "🐳", O: "🐙" },
    { id: "snack", label: "Snack", X: "🍕", O: "🍔" },
    { id: "bloom", label: "Bloom", X: "🌸", O: "🍀" },
    { id: "bots", label: "Bots", X: "😎", O: "🤖" },
];

export function getTheme(id: string): MarkTheme {
    return MARK_THEMES.find((t) => t.id === id) ?? MARK_THEMES[0];
}
