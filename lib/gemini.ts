import { auth } from './firebase';

export async function askGemini(userPrompt: string) {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error("User not authenticated.");
  }

  const res = await fetch("/api/ask", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-user-id": currentUser.uid
    },
    body: JSON.stringify({
      prompt: userPrompt
    })
  });

  if (!res.ok) {
    const msg = await res.text();
    if (res.status === 429) {
      throw new Error("Too many requests. Please wait before trying again.");
    }
    throw new Error(msg || "AI request failed.");
  }

  const data = await res.json();
  return data?.response || "I could not generate a response this time.";
}
