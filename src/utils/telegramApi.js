import axios from "axios";

export async function submitTelegramForm(payload) {
  const response = await axios.post("/api/telegram", payload, {
    headers: { "Content-Type": "application/json" },
  });
  return response.data;
}
