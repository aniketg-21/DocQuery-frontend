export interface ChatMessage {
  id: React.Key;
  role: "user" | "system";
  content: string | Blob;
}
