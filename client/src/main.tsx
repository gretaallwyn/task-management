import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Add CSS for slide-in animation
const style = document.createElement('style');
style.textContent = `
  .slide-in {
    animation: slideIn 0.3s ease-in-out forwards;
  }
  @keyframes slideIn {
    from { transform: translateX(-100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  .fade-in {
    animation: fadeIn 0.3s ease-in-out forwards;
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .task-card {
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .task-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  }
`;
document.head.appendChild(style);

createRoot(document.getElementById("root")!).render(<App />);
