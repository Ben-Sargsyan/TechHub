document.addEventListener('DOMContentLoaded', () => {
    const conversationsList = document.getElementById('conversationsList');
    const refreshButton = document.getElementById('refreshConversations');

    const chatPlaceholder = document.getElementById('chatPlaceholder');
    const activeChat = document.getElementById('activeChat');

    const activeUserImage = document.getElementById('activeUserImage');
    const activeUserName = document.getElementById('activeUserName');
    const activeChatStatus = document.getElementById('activeChatStatus');

    const messagesList = document.getElementById('messagesList');
    const messageForm = document.getElementById('messageForm');
    const messageInput = document.getElementById('messageInput');
    const sendButton = document.getElementById('sendMessageButton');

    const chatNotice = document.getElementById('chatNotice');

    if (
        !conversationsList ||
        !chatPlaceholder ||
        !activeChat ||
        !messagesList ||
        !messageForm ||
        !messageInput ||
        !sendButton
    ) {
        console.error('Admin chat: required HTML elements not found.');
        return;
    }

    if (typeof io !== 'function') {
        console.error('Socket.IO is not loaded.');
        return;
    }

    const socket = window.techHubSocket ||
        (window.techHubSocket = io());

    let conversations = [];

    let currentConversationId = null;

    let currentConversationStatus = 'open';

    const renderedMessageIds = new Set();

    function showNotice(message) {

        if (!chatNotice) return;

        chatNotice.textContent = message;
    }

    function scrollToBottom() {

        messagesList.scrollTop = messagesList.scrollHeight;
    }

    socket.on('connect', () => {

        console.log('Admin chat connected:', socket.id);

        loadConversations();
    });


    socket.on('connect_error', error => {

        console.error(
            'Socket connection error:',
            error.message
        );

        showNotice('Failed to connect to the chat.');
    });


    socket.on('disconnect', reason => {

        console.log('Admin chat disconnected:', reason);

        showNotice('Connection interrupted. Reconnecting...');
    });


    socket.on('chat:error', (data = {}) => {

        showNotice(data.message || 'A chat error occurred.');
    });

    async function loadConversations() {

        conversationsList.replaceChildren();

        const loading = document.createElement('p');

        loading.className = 'empty-state';

        loading.textContent = 'Loading conversations...';

        conversationsList.append(loading);

        try {

            const response = await fetch('/conversations', {
                credentials: 'same-origin'
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            conversations = Array.isArray(data.conversations)
                ? data.conversations
                : [];

            renderConversations();

        } catch (error) {

            console.error('Loading conversations error:', error);

            conversationsList.replaceChildren();

            const errorMessage = document.createElement('p');

            errorMessage.className = 'empty-state';

            errorMessage.textContent = 'Failed to load conversations.';

            conversationsList.append(errorMessage);
        }
    }

    function renderConversations() {

        conversationsList.replaceChildren();

        if (conversations.length === 0) {

            const empty = document.createElement('p');

            empty.className = 'empty-state';

            empty.textContent = 'There are no dialogues yet.';

            conversationsList.append(empty);

            return;
        }

        conversations.forEach(conversation => {

            const user = conversation.user || {};

            const button = document.createElement('button');

            button.type = 'button';

            button.className = 'conversation-item';

            if (
                String(conversation.id) ===
                String(currentConversationId)
            ) {
                button.classList.add('active');
            }

            const name = document.createElement('span');

            name.className = 'conversation-name';

            name.textContent =
                user.name || `User #${user.id || conversation.userId}`;

            const preview = document.createElement('span');

            preview.className = 'conversation-preview';

            preview.textContent =
                conversation.status === 'closed'
                    ? 'Dialogue closed'
                    : `Dialogue #${conversation.id}`;

            button.append(name, preview);

            button.addEventListener('click', () => {

                openConversation(conversation.id);

            });

            conversationsList.append(button);

        });
    }

    function openConversation(conversationId) {

        const conversation = conversations.find(
            item => String(item.id) === String(conversationId)
        );

        if (!conversation) {

            showNotice('Dialogue not found.');

            return;
        }

        currentConversationId = conversation.id;

        currentConversationStatus = conversation.status;

        const user = conversation.user || {};

        if (activeUserImage) {

            activeUserImage.src = user.avatar || '/image/default-avatar.png';
        }

        if (activeUserName) {

            activeUserName.textContent =
                user.name || `User #${user.id || conversation.userId}`;
        }

        if (activeChatStatus) {

            activeChatStatus.textContent =
                conversation.status === 'closed'
                    ? 'Closed'
                    : 'Open';
        }

        chatPlaceholder.hidden = true;

        activeChat.hidden = false;

        messagesList.replaceChildren();

        renderedMessageIds.clear();

        showNotice('');

        messageInput.disabled = conversation.status === 'closed';

        sendButton.disabled = conversation.status === 'closed';

        if (conversation.status === 'closed') {

            showNotice(
                'This conversation is closed. Sending messages is not possible.'
            );
        }

        renderConversations();

        socket.emit('chat:open', {
            conversationId: conversation.id
        });
    }

    socket.on('chat:history', (data = {}) => {

        if (
            String(data.conversationId) !==
            String(currentConversationId)
        ) {
            return;
        }

        messagesList.replaceChildren();

        renderedMessageIds.clear();

        (data.messages || []).forEach(renderMessage);

        scrollToBottom();
    });

    socket.on('chat:new-message', message => {

        if (!message) return;

        if (
            String(message.conversationId) ===
            String(currentConversationId)
        ) {

            renderMessage(message);

            scrollToBottom();
        }

        loadConversations();
    });

    socket.on('chat:admin-notification', () => {

        console.log('New chat notification received by admin.');

        loadConversations();
    });

    function renderMessage(message) {

        if (!message) return;

        const messageId = message.id != null
            ? String(message.id)
            : null;

        if (messageId && renderedMessageIds.has(messageId)) {
            return;
        }

        if (messageId) {
            renderedMessageIds.add(messageId);
        }

        const bubble = document.createElement('div');

        bubble.className =
            `message-bubble ${
                message.senderRole === 'admin' ? 'admin' : 'user'
            }`;

        const role = document.createElement('span');

        role.className = 'message-role';

        role.textContent =
            message.senderRole === 'admin'
                ? 'Support'
                : 'User';

        const text = document.createElement('div');

        text.textContent = message.message ?? '';

        const time = document.createElement('span');

        time.className = 'message-time';

        const date = new Date(message.createdAt);

        time.textContent = Number.isNaN(date.getTime())
            ? ''
            : date.toLocaleString('ru-RU', {
                day: '2-digit',
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });

        bubble.append(role, text, time);

        messagesList.append(bubble);
    }

    messageForm.addEventListener('submit', event => {

        event.preventDefault();

        const message = messageInput.value.trim();

        if (!message) return;

        if (!currentConversationId) {

            showNotice('Сначала выберите диалог.');

            return;
        }

        if (currentConversationStatus === 'closed') {

            showNotice('Нельзя отправлять сообщения в закрытый диалог.');

            return;
        }

        if (!socket.connected) {

            showNotice('Нет соединения с сервером. Попробуйте позже.');

            return;
        }

        if (message.length > 2000) {

            showNotice('Максимальная длина сообщения — 2000 символов.');

            return;
        }

        socket.emit('chat:send', {
            conversationId: currentConversationId,
            message
        });

        messageInput.value = '';

        showNotice('');

        messageInput.focus();
    });

    if (refreshButton) {

        refreshButton.addEventListener('click', loadConversations);
    }

});
