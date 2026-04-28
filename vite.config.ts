import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      "mqrn9q-5173.csb.app", // Alamat yang tadi terblokir
      ".csb.app", // Mengizinkan semua alamat dari codesandbox
    ],
  },
});
