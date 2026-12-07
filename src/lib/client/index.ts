// The deployed site talks to the server. The single-file preview build swaps this
// module for ./local (see preview/vite.config.ts).
export { client } from "./remote";
export type * from "./types";
