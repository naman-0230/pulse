import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/animations.css";
import "./styles/components.css";
import "./styles/layout.css";
import "./styles/pages.css";
import "./styles/dashboard.css";
import "./styles/inbox.css";
import "./styles/email-detail.css";
import "./styles/accounts.css";
import "./styles/settings.css";
import "./styles/actions.css";
import "./styles/auth.css";
import "./styles/suggestions.css";
import "./styles/memory.css";
import "./styles/digests.css";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);