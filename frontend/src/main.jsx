import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./AuthContext";
import { FavouritesProvider } from "./FavouritesContext";
import { applySavedTheme } from "./theme";
import { LanguageProvider } from "./LanguageContext";
import "./App.css";

applySavedTheme();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <FavouritesProvider>
          <LanguageProvider>
            {(lang) => <App key={lang} />}
          </LanguageProvider>
        </FavouritesProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
