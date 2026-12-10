// content/connor.md is imported as a string (turbopack rule in next.config.ts).
declare module "*.md" {
  const text: string;
  export default text;
}
