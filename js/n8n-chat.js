// EduFunnel chat widget connected to the local n8n AI Agent.
import { createChat } from "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/chat.bundle.es.js";

const chatStyles = document.createElement("link");
chatStyles.rel = "stylesheet";
chatStyles.href = "https://cdn.jsdelivr.net/npm/@n8n/chat/dist/style.css";
document.head.appendChild(chatStyles);

const N8N_CHAT_URL = "https://earthy-consumer-bullwhip.ngrok-free.dev/webhook/7c747bf0-7833-4c26-ae8d-9dcf34eba76f/chat";
createChat({
  webhookUrl: N8N_CHAT_URL,
  webhookConfig: {
    method: "POST",
    headers: { "ngrok-skip-browser-warning": "true" }
  },
  mode: "window",
  showWelcomeScreen: false,
  loadPreviousSession: false,
  initialMessages: [
    "Halo! 👋",
    "Saya EduFunnel Assistant. Tanyakan data funnel penerimaan 2025, seperti jumlah pengunjung, pendaftar, peserta tes, daftar ulang, dan mahasiswa yang berkuliah."
  ],
  i18n: {
    en: {
      title: "EduFunnel Assistant",
      subtitle: "Terhubung ke n8n",
      footer: "",
      getStarted: "Mulai chat",
      inputPlaceholder: "Tulis pertanyaanmu..."
    }
  }
});
