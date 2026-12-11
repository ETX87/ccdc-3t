import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AuthProvider } from "./auth/AuthContext";
import { App } from "./App";
import "./styles.css";
import "./gd/demo.css"; // khung + thanh phan Apple (tu sinh tu demo sep duyet)
import "./gd/bo-sung.css";
import "./gd/apple-cu.css"; // lop phu: man cu (class cu) trong khung moi -> kieu Apple
import { CuaSoThongTin } from "./components/CuaSoThongTin";
import "./lib/caiDatApp"; // bat som beforeinstallprompt + dang ky service worker (PWA)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
      <CuaSoThongTin />
    </AuthProvider>
  </StrictMode>,
);
