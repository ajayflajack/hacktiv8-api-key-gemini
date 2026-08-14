const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Menyimpan seluruh percakapan
const conversation = [];

form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const userMessage = input.value.trim();

    if (!userMessage) return;

    // Tampilkan pesan user
    appendMessage('user', userMessage);

    // Simpan pesan user
    conversation.push({
        role: 'user',
        text: userMessage
    });

    input.value = '';

    // Tampilkan status
    const loadingMessage = appendMessage('bot', 'Gemini is thinking...');

    try {
        // Kirim seluruh conversation ke backend
        const response = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                conversation: conversation
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Terjadi kesalahan pada server.');
        }

        // Hapus pesan "Gemini is thinking..."
        loadingMessage.remove();

        // Tampilkan jawaban Gemini
        appendMessage('bot', data.result);

        // Simpan jawaban Gemini ke conversation
        conversation.push({
            role: 'model',
            text: data.result
        });

    } catch (error) {
        console.error(error);

        loadingMessage.textContent =
            'Maaf, terjadi kesalahan saat menghubungi server.';
    }
});

function appendMessage(sender, text) {
    const msg = document.createElement('div');

    msg.classList.add('message', sender);
    msg.textContent = text;

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;

    return msg;
}