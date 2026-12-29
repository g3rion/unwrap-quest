// What esbuild reads for the code besides TypeScript: question lists as text, and styles that only have to be loaded.
declare module '*.txt' {
  const text: string;
  export default text;
}
declare module '*.css';
// What Safari called it at first
declare var webkitAudioContext: typeof AudioContext;
// The browser turns these into text by itself.
interface Element {
  setAttribute(name: string, value: string | number | boolean): void;
}
interface CSSStyleDeclaration {
  setProperty(name: string, value: string | number | null, priority?: string): void;
}
