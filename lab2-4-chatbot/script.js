const WEBHOOK_URL = "http://localhost:5678/webhook/b478274f-ca3f-41ef-b84c-f65c12d0f0fe";

// every chat conversation is identified by a session id
const sessionId = crypto.randomUUID();

const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const sendButton = document.querySelector("#sendButton");
const messages = document.querySelector("#messages");

chatForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const message = chatInput.value.trim();
    if (!message) {
        return;
    }
    sendMessage(message);
})

async function sendMessage(message) {
    // todo: add the user's message to the chat inteface
    addMessage(message, "user")

    // prevent the user from spamming
    chatInput.disabled = true;
    sendButton.disabled = true;

    const pending = addMessage("...", "assistant")

    try {
        const response = await axios.post(WEBHOOK_URL, {
            sessionId: sessionId,
            chatInput: message
        });

        console.log(response.data)
        pending.innerHTML = marked.parse(response.data.output);
        

    } catch (e) {
        console.error(e);
        pending.className = "message alert alert-danger mb-0 rounded-3 px-3 py-2";
        pending.textContent = "Request failed: " + e.message
    } finally {
        chatInput.disabled = false;
        sendButton.disabled = false;
        chatInput.value = "";
        chatInput.focus();
        messages.scrollTop = messages.scrollHeight;
    }
}

/**
 * 
 * @param {*} content content of the chat message
 * @param {*} role user or assistant (AI agent)
 */
function addMessage(content, role) {
    const wrapper = document.createElement("div");
    const bubble = document.createElement("div");

    if (role==="user") {
        wrapper.className = "d-flex justify-content-end"
    } else {
        wrapper.className = "d-flex justify-content-start"
    }

    if (role==="user") {
        bubble.className = "message bg-primary text-white rounded-3 px-3 py-2"
    } else {
        bubble.className = "message bg-body-secondary rounded-3 px-3 py-2"
    }

    if (role==="assistant") {
        // convert the markdown to HTML for proper formatting
        bubble.innerHTML = marked.parse(content)
    } else {
        bubble.textContent = content;
    }

    wrapper.appendChild(bubble);
    messages.appendChild(wrapper);
    messages.scrollTop = messages.scrollHeight;

    return bubble;
}