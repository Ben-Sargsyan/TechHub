const socket = io();

const statusElement = document.getElementById('status');
const messagesElement = document.getElementById('messages');
const emptyState = document.getElementById('emptyState');
const form = document.getElementById('chatForm');
const input = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const characterCount = document.getElementById('characterCount');
const notice = document.getElementById('chatNotice');

let currentConversationId = null;
let authenticated = false;
let lastMarkedConversationId = null;

const currentYear = document.getElementById('currentYear');

if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
}

function setStatus(text, state = 'connecting') {
    if (!statusElement) return;

    statusElement.textContent = text;
    statusElement.dataset.state = state;
}

function updateEmptyState() {
    if (!messagesElement || !emptyState) return;

    const hasMessages = messagesElement.querySelector('.message-row');

    emptyState.hidden = Boolean(hasMessages);
}

function renderMessage(message) {
    if (!message || message.id == null) return;

    const existingMessage = Array.from(
        messagesElement.querySelectorAll('[data-message-id]')
    ).some(element =>
        element.dataset.messageId === String(message.id)
    );

    if (existingMessage) return;

    const isAdmin = message.senderRole === 'admin';

    const row = document.createElement('div');
    row.className = `message-row ${isAdmin ? 'received' : 'sent'}`;

    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${isAdmin ? 'admin' : 'user'}`;

    const role = document.createElement('div');
    role.className = 'message-role';
    role.textContent = isAdmin ? 'TechHub Support' : 'You';

    const text = document.createElement('div');
    text.className = 'message-text';
    text.textContent = message.message ?? '';

    bubble.append(role, text);
    row.appendChild(bubble);

    row.dataset.messageId = String(message.id);

    emptyState.hidden = true;
    messagesElement.appendChild(row);

    messagesElement.scrollTop = messagesElement.scrollHeight;
}

function renderHistory(data) {
    if (!data || !data.conversationId) return;

    currentConversationId = data.conversationId;

    messagesElement
        .querySelectorAll('.message-row')
        .forEach(element => element.remove());

    (data.messages || []).forEach(renderMessage);

    updateEmptyState();

    setStatus('Connected to support', 'connected');

    if (notice) {
        notice.textContent = '';
    }

    if (
        String(lastMarkedConversationId) !==
        String(currentConversationId)
    ) {
        lastMarkedConversationId = currentConversationId;

        markChatNotificationsAsRead(currentConversationId);
    }
}


socket.on('connect', () => {
    setStatus('Connected to server', 'connected');
});

socket.on('session:status', data => {
    authenticated = Boolean(data?.authenticated);

    if (!authenticated) {
        setStatus('Please sign in to chat', 'error');

        if (notice) {
            notice.textContent =
                'Please sign in to your account to contact support.';
        }

        if (sendButton) {
            sendButton.disabled = true;
        }

        return;
    }

    if (sendButton) {
        sendButton.disabled = false;
    }

    if (notice) {
        notice.textContent = '';
    }
});

socket.on('chat:ready', data => {
    renderHistory(data);
});

socket.on('chat:history', data => {
    renderHistory(data);
});

socket.on('chat:new-message', message => {
    renderMessage(message);
});

socket.on('chat:error', data => {
    if (notice) {
        notice.textContent =
            data?.message || 'Unable to send message.';
    }
});

socket.on('disconnect', () => {
    setStatus('Reconnecting...', 'connecting');
});

socket.on('connect_error', error => {
    setStatus('Connection failed', 'error');

    if (notice) {
        notice.textContent =
            'Unable to connect to support. Please try again.';
    }

    console.error('Socket connection error:', error.message);
});

if (input) {
    input.addEventListener('input', () => {
        if (characterCount) {
            characterCount.textContent =
                `${input.value.length} / 2000`;
        }

        input.style.height = 'auto';

        input.style.height =
            `${Math.min(input.scrollHeight, 120)}px`;
    });

    input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            form.requestSubmit();
        }
    });
}

if (form) {
    form.addEventListener('submit', event => {
        event.preventDefault();

        const message = input.value.trim();

        if (!message) return;

        if (!authenticated) {
            notice.textContent = 'Please sign in to send a message.';
            return;
        }

        if (currentConversationId == null) {
            notice.textContent =
                'Please wait while the chat is loading.';
            return;
        }

        if (message.length > 2000) {
            notice.textContent =
                'Maximum message length is 2000 characters.';
            return;
        }

        socket.emit('chat:send', {
            message,
            conversationId: currentConversationId
        });

        input.value = '';
        input.style.height = 'auto';

        if (characterCount) {
            characterCount.textContent = '0 / 2000';
        }

        notice.textContent = '';
        input.focus();
    });
}

async function markChatNotificationsAsRead(conversationId) {
    if (!conversationId) return;

    try {
        const response = await fetch(
            `/notifications/user/read/${encodeURIComponent(conversationId)}`,
            {
                method: 'PATCH',
                credentials: 'same-origin'
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        const badge = document.getElementById('chatNotificationBadge');
        const unreadLabel = document.getElementById('chatUnreadLabel');
        const subtitle = document.getElementById('chatNotificationSubtitle');

        const unreadCount = Number(data.unreadCount) || 0;

        if (badge) {
            badge.textContent = unreadCount > 99
                ? '99+'
                : String(unreadCount);

            badge.classList.toggle('hidden', unreadCount === 0);
        }

        if (unreadLabel) {
            unreadLabel.textContent = `${unreadCount} unread`;
        }

        if (subtitle) {
            subtitle.textContent = unreadCount > 0
                ? `${unreadCount} unread messages`
                : 'You are all caught up';
        }

        console.log(
            'Notifications marked as read:',
            conversationId
        );

    } catch (error) {
        console.error(
            'Mark notifications as read error:',
            error
        );
    }
}
