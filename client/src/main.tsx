import React from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "./_core/ErrorBoundary";
import App from "./App";
import "./index.css";

// This portfolio is a public, static-first frontend. It does not use accounts
// or tRPC data, so mounting auth/query providers here only creates an
// unnecessary dependency on the preview API being available.
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
