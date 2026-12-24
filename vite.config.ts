import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/petcat-cia/" : "/",
  plugins: [
    react(),
    {
      name: "prototype-policy",
      apply: "build",
      transformIndexHtml() {
        const policy =
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; base-uri 'none'; object-src 'none'; form-action 'none'";
        return [
          {
            tag: "meta",
            attrs: { "http-equiv": "Content-Security-Policy", content: policy },
            injectTo: "head-prepend",
          },
        ];
      },
    },
  ],
  server: { port: 5173, strictPort: true },
}));
