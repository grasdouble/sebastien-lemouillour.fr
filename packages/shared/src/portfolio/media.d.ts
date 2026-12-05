declare module '*.webp?inline' {
  const url: string;
  export default url;
}

declare module '*.svg?raw' {
  const markup: string;
  export default markup;
}
