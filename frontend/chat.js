const server =
  "https://priscilla-em-chat-application-backend.hosting.codeyourfuture.io"; // backend address
const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");

const state = { messages: [] }; // keep all messages

// Render chat messages
function render() {
  chatBox.innerHTML = "";
  state.messages.forEach((msg) => {
    const div = document.createElement("div");
    div.textContent = `${msg.user}: ${msg.text}`;
    div.style.color = msg.color || "black";
    chatBox.appendChild(div);
  });
  chatBox.scrollTop = chatBox.scrollHeight;
}

// Long-polling: keep fetching new messages
const keepFetchingMessages = async () => {
  const lastMessageTime =
    state.messages.length > 0
      ? state.messages[state.messages.length - 1].timestamp
      : null;

  const queryString = lastMessageTime ? `?since=${lastMessageTime}` : "";
  const url = `${server}/messages${queryString}`;

  try {
    const rawResponse = await fetch(url);
    const response = await rawResponse.json();
    state.messages.push(...response);
    render();
  } catch (err) {
    console.error("Error fetching messages:", err);
  }

  // keep checking again
  setTimeout(keepFetchingMessages, 100);
};

// Send new message
chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const user = document.getElementById("user").value.trim();
  const text = document.getElementById("message").value.trim();
  const color = document.getElementById("color").value;

  if (!user || !text) return;

  try {
    await fetch(`${server}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, text, color }),
    });

    document.getElementById("message").value = "";
  } catch (err) {
    console.error("Error sending message:", err);
  }
});

// Start long-polling when page loads
keepFetchingMessages();
render();
