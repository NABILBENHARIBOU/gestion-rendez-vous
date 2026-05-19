import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";
import { Toaster } from 'react-hot-toast';

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Toaster position="top-right" />  
  </>
);