/** First letter for the round avatar button. Works with emoji and spaces too. */
export const initial = (name: string): string => Array.from(name.trim())[0]?.toUpperCase() ?? '·';
