/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string; // ex.: http://localhost:3000
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
