// Friday AI Chat Widget - Integrated Voice Assistant
class FridayChatWidget {
    constructor() {
        this.isVisible = false;
        this.isMinimized = false;
        this.messages = [];
        this.isListening = false;
        this.recognition = null;
        this.currentEmotion = 'neutral';
        this.init();
    }

    init() {
        this.createWidget();
        this.bindEvents();
        this.loadMessages();
    }

    createWidget() {
        const widgetHTML = `
            <div id="friday-chat-widget" class="fixed bottom-4 right-4 z-50 hidden">
                <!-- Chat Button -->
                <div id="chat-toggle-btn" class="w-14 h-14 bg-gradient-to-r from-green-400 to-blue-500 rounded-full shadow-2xl cursor-pointer flex items-center justify-center text-white text-2xl hover:scale-110 transition-all duration-300">
                    💬
                </div>

                <!-- Chat Window -->
                <div id="chat-window" class="hidden absolute bottom-16 right-0 w-96 max-w-sm bg-gray-800/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 overflow-hidden">
                    <!-- Header -->
                    <div class="bg-gradient-to-r from-green-400 to-blue-500 p-4 flex items-center justify-between">
                        <div class="flex items-center">
                            <div class="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center mr-3">
                                <span class="text-sm">🎙️</span>
                            </div>
                            <div>
                                <h3 class="text-white font-semibold">Friday AI Assistant</h3>
                                <p class="text-white/70 text-xs">Always ready to help</p>
                            </div>
                        </div>
                        <div class="flex items-center space-x-2">
                            <button id="minimize-btn" class="text-white hover:bg-white/20 rounded-full p-1 transition-colors">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                                </svg>
                            </button>
                            <button id="close-btn" class="text-white hover:bg-white/20 rounded-full p-1 transition-colors">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                                </svg>
                            </button>
                        </div>
                    </div>

                    <!-- Messages Container -->
                    <div id="messages-container" class="h-80 overflow-y-auto p-4 space-y-3">
                        <div class="text-center text-gray-400 text-sm py-4">
                            <div class="mb-2">👋</div>
                            Say "Friday, answer me" to start chatting!
                        </div>
                    </div>

                    <!-- Voice Status -->
                    <div id="voice-status" class="hidden px-4 py-2 bg-blue-500/20 border-t border-white/10">
                        <div class="flex items-center justify-center space-x-2">
                            <div class="flex space-x-1">
                                <div class="wave-bar bg-blue-400"></div>
                                <div class="wave-bar bg-blue-400" style="animation-delay: 0.1s"></div>
                                <div class="wave-bar bg-blue-400" style="animation-delay: 0.2s"></div>
                                <div class="wave-bar bg-blue-400" style="animation-delay: 0.3s"></div>
                            </div>
                            <span class="text-blue-300 text-sm">Listening...</span>
                        </div>
                    </div>

                    <!-- Input Area -->
                    <div class="p-4 border-t border-white/10">
                        <div class="flex items-center space-x-2">
                            <button id="voice-input-btn" class="p-2 bg-green-500/20 hover:bg-green-500/30 rounded-full text-green-400 transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path>
                                </svg>
                            </button>
                            <input type="text" id="message-input" placeholder="Type your message..." class="flex-1 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-green-400">
                            <button id="send-btn" class="p-2 bg-green-500 hover:bg-green-600 rounded-full text-white transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', widgetHTML);
        this.bindWidgetEvents();
    }

    bindEvents() {
        // Listen for Friday activation command from voice_handler.js
        // The voice_handler.js will call window.fridayChatWidget.show() when "Friday, answer me" is detected
    }

    bindWidgetEvents() {
        const toggleBtn = document.getElementById('chat-toggle-btn');
        const closeBtn = document.getElementById('close-btn');
        const minimizeBtn = document.getElementById('minimize-btn');
        const sendBtn = document.getElementById('send-btn');
        const voiceBtn = document.getElementById('voice-input-btn');
        const input = document.getElementById('message-input');

        toggleBtn.addEventListener('click', () => this.toggle());
        closeBtn.addEventListener('click', () => this.hide());
        minimizeBtn.addEventListener('click', () => this.minimize());

        sendBtn.addEventListener('click', () => this.sendMessage());
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        voiceBtn.addEventListener('click', () => this.toggleVoiceInput());
    }

    show() {
        const widget = document.getElementById('friday-chat-widget');
        widget.classList.remove('hidden');
        this.isVisible = true;
        this.isMinimized = false;
        this.updateUI();

        // Stop Friday's continuous listening when chat widget opens
        if (window.stopFridayListening) {
            window.stopFridayListening();
        }

        this.addMessage('Hello! I\'m Friday, your AI study companion. How can I help you today?', 'friday');
        this.speakMessage('Hello! I\'m Friday, your AI study companion. How can I help you today?');

        // Automatically start continuous voice input in chat widget
        setTimeout(() => {
            this.startContinuousVoiceInput();
        }, 1000);
    }

    hide() {
        // Stop any current speaking and voice input
        speechSynthesis.cancel();
        this.stopVoiceInput();

        const widget = document.getElementById('friday-chat-widget');
        widget.classList.add('hidden');
        this.isVisible = false;

        // Start Friday's continuous listening when chat widget is closed
        if (window.startFridayListening) {
            window.startFridayListening();
        }

        // Speak goodbye message after widget closes
        setTimeout(() => {
            this.speakMessage('Chat closed. Say Friday answer me anytime to chat again.');
        }, 500);
    }

    toggle() {
        if (this.isVisible) {
            if (this.isMinimized) {
                this.restore();
            } else {
                this.minimize();
            }
        } else {
            this.show();
        }
    }

    minimize() {
        this.isMinimized = true;
        this.updateUI();
    }

    restore() {
        this.isMinimized = false;
        this.updateUI();
    }

    updateUI() {
        const chatWindow = document.getElementById('chat-window');
        const toggleBtn = document.getElementById('chat-toggle-btn');

        if (this.isMinimized) {
            chatWindow.classList.add('hidden');
            toggleBtn.innerHTML = '💬';
        } else if (this.isVisible) {
            chatWindow.classList.remove('hidden');
            toggleBtn.innerHTML = '−';
        }
    }

    async sendMessage() {
        const input = document.getElementById('message-input');
        const message = input.value.trim();

        if (!message) return;

        this.addMessage(message, 'user');
        input.value = '';

        try {
            const response = await this.callAI(message);
            this.addMessage(response, 'friday');
            this.speakMessage(response);
        } catch (error) {
            console.error('AI call failed:', error);
            const errorMsg = 'Sorry, I\'m having trouble connecting right now. Please try again.';
            this.addMessage(errorMsg, 'friday');
            this.speakMessage(errorMsg);
        }
    }

    async callAI(message) {
        // Check for "wait" command to stop speaking
        if (message.toLowerCase().includes('wait')) {
            speechSynthesis.cancel();
            this.addMessage('Okay, I\'ll stop speaking. You can continue when ready.', 'friday');
            // Don't restart listening - let continuous listening continue normally
            return;
        }

        // Check for "bye" command to close chat
        if (message.toLowerCase().includes('bye')) {
            speechSynthesis.cancel(); // Stop any current speaking
            this.addMessage('Goodbye! Chat closed. Say "Friday, answer me" anytime to chat again.', 'friday');
            setTimeout(() => {
                this.hide();
                // Speak goodbye message after widget closes
                setTimeout(() => {
                    this.speakMessage('Goodbye! Chat closed. Say Friday answer me anytime to chat again.');
                }, 500);
            }, 2000);
            return;
        }

        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                emotion: this.currentEmotion
            })
        });

        const data = await response.json();

        if (data.action === 'exit_chat') {
            this.hide();
            return data.response;
        }

        return data.response || 'I\'m sorry, I couldn\'t process that request.';
    }

    addMessage(text, sender) {
        const container = document.getElementById('messages-container');
        const messageDiv = document.createElement('div');

        messageDiv.className = `message flex ${sender === 'user' ? 'justify-end' : 'justify-start'} animate-slide-in`;
        messageDiv.innerHTML = `
            <div class="max-w-xs px-4 py-2 rounded-2xl ${
                sender === 'user'
                    ? 'bg-green-500 text-white'
                    : 'bg-white/10 text-white border border-white/20'
            }">
                <p class="text-sm">${text}</p>
                <p class="text-xs opacity-70 mt-1">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
        `;

        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
        this.messages.push({text, sender, timestamp: Date.now()});
    }

    speakMessage(text) {
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech before starting new speech
            speechSynthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-US';
            utterance.rate = 0.9;
            utterance.pitch = 1;
            utterance.volume = 1;

            // Use a more natural voice if available
            const voices = speechSynthesis.getVoices();
            const preferredVoice = voices.find(voice =>
                voice.name.includes('Female') || voice.name.includes('Samantha') || voice.lang === 'en-US'
            );
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }

            speechSynthesis.speak(utterance);
        }
    }

    toggleVoiceInput() {
        if (this.isListening) {
            this.stopVoiceInput();
        } else {
            this.startVoiceInput();
        }
    }

    startVoiceInput() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.addMessage('Voice input is not supported in this browser.', 'friday');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
            this.isListening = true;
            document.getElementById('voice-status').classList.remove('hidden');
            document.getElementById('voice-input-btn').classList.add('text-red-400');
        };

        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            if (finalTranscript) {
                document.getElementById('message-input').value = finalTranscript;
                this.sendMessage();
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Voice recognition error:', event.error);
            this.stopVoiceInput();
        };

        this.recognition.onend = () => {
            this.stopVoiceInput();
            // Auto-restart continuous listening if widget is still visible and not minimized
            if (this.isVisible && !this.isMinimized) {
                setTimeout(() => {
                    this.startVoiceInput();
                }, 1000); // Increased delay to prevent glitches
            }
        };

        this.recognition.start();
    }

    startContinuousVoiceInput() {
        // Start continuous voice input for the chat widget
        this.startVoiceInput();
    }

    stopVoiceInput() {
        if (this.recognition) {
            this.recognition.stop();
        }
        this.isListening = false;
        document.getElementById('voice-status').classList.add('hidden');
        document.getElementById('voice-input-btn').classList.remove('text-red-400');
    }

    loadMessages() {
        // Load previous messages from localStorage if available
        const saved = localStorage.getItem('friday-chat-messages');
        if (saved) {
            try {
                this.messages = JSON.parse(saved);
                this.messages.forEach(msg => this.addMessage(msg.text, msg.sender));
            } catch (e) {
                console.error('Failed to load saved messages:', e);
            }
        }
    }

    saveMessages() {
        localStorage.setItem('friday-chat-messages', JSON.stringify(this.messages));
    }
}

// Initialize the chat widget when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize on all pages including chat page
    window.fridayChatWidget = new FridayChatWidget();
});

// CSS for animations
const style = document.createElement('style');
style.textContent = `
    .animate-slide-in {
        animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .wave-bar {
        width: 4px;
        height: 20px;
        background: currentColor;
        border-radius: 2px;
        animation: wave 1.5s ease-in-out infinite;
    }

    @keyframes wave {
        0%, 100% { height: 20px; }
        50% { height: 40px; }
    }
`;
document.head.appendChild(style);
