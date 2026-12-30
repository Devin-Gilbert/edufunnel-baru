// Delegate the EduFunnel chat widget to the local n8n AI Agent.
import("./n8n-chat.js").catch((error) => {
  console.error("EduFunnel AI chat could not load:", error);
});
