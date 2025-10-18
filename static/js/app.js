// Global JavaScript for the Emotion-Based AI Study Companion

document.addEventListener('DOMContentLoaded', function() {
    console.log('AI Study Companion loaded');

    // Initialize Socket.IO connection
    const socket = io();

    // Navigation functionality
    initializeNavigation();

    // Initialize page-specific features
    initializePageFeatures();

    // Voice assistant setup
    initializeVoiceAssistant();

    // Accessibility features
    initializeAccessibility();

    // Error handling
    initializeErrorHandling();

    function initializeNavigation() {
        // Add active state to current page navigation
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('nav a');
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPath || (currentPath === '/' && href === '/')) {
                link.classList.add('text-green-400', 'font-bold');
                link.classList.remove('hover:text-green-400');
            }
        });
        // Let browser handle all navigation naturally
    }

    function initializePageFeatures() {
        // Add loading animations to buttons
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                if (!this.classList.contains('no-pulse')) {
                    this.classList.add('animate-pulse');
                    setTimeout(() => {
                        this.classList.remove('animate-pulse');
                    }, 1000);
                }
            });
        });

        // Initialize tooltips
        const tooltipElements = document.querySelectorAll('[title]');
        tooltipElements.forEach(element => {
            element.setAttribute('data-original-title', element.getAttribute('title'));
            element.removeAttribute('title');
            element.addEventListener('mouseenter', showTooltip);
            element.addEventListener('mouseleave', hideTooltip);
        });
    }

    function initializeVoiceAssistant() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            console.log('Voice recognition supported');
            window.voiceSupported = true;
        } else {
            console.log('Voice recognition not supported');
            window.voiceSupported = false;
        }

        // Global voice command handler - DISABLED when on chat page
        window.handleVoiceCommand = function(command) {
            const cmd = command.toLowerCase().trim();

            // If on chat page, don't process global commands - let chat page handle it
            if (window.location.pathname === '/chat') {
                return;
            }

            // Check if user is addressing Friday
            const isAddressingFriday = cmd.includes('friday') || cmd.includes('hey friday') || cmd.includes('hi friday') || cmd.includes('hello friday');

            if (isAddressingFriday) {
                showNotification('Friday is active in chat mode. Visit /chat for voice interaction.', 'info');
                return;
            }

            // Process other commands only if not on chat page
            processCommand(cmd);
        };

        function processCommand(cmd) {
            if (cmd.includes('home')) {
                window.location.href = '/';
            } else if (cmd.includes('emotion') && cmd.includes('detector')) {
                window.location.href = '/detector';
            } else if (cmd.includes('chat') || cmd.includes('ai')) {
                window.location.href = '/chat';
            } else if (cmd.includes('analytics') || cmd.includes('dashboard')) {
                window.location.href = '/dashboard';
            } else if (cmd.includes('motivation')) {
                window.location.href = '/motivation';
            } else if (cmd.includes('learning') || cmd.includes('quiz')) {
                window.location.href = '/learning';
            } else if (cmd.includes('settings')) {
                window.location.href = '/settings';
            } else if (cmd.includes('start') && cmd.includes('detection')) {
                socket.emit('start_emotion_detection');
                showNotification('Starting emotion detection...', 'info');
            } else if (cmd.includes('stop') && cmd.includes('detection')) {
                socket.emit('stop_emotion_detection');
                showNotification('Stopping emotion detection...', 'info');
            } else {
                showNotification('Command not recognized. Try: "Friday, go to chat", "start emotion detection"', 'warning');
            }
        }
    }

    function initializeAccessibility() {
        // Keyboard navigation
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                // Close any open modals or menus
                const openMenus = document.querySelectorAll('.menu.open, .modal.open');
                openMenus.forEach(menu => menu.classList.remove('open'));
            }

            // Voice command shortcut (Ctrl+Shift+V) - DISABLED on chat page
            if (window.location.pathname !== '/chat' && e.ctrlKey && e.shiftKey && e.key === 'V') {
                e.preventDefault();
                startVoiceCommand();
            }
        });

        // Load saved accessibility settings
        loadAccessibilitySettings();
    }

    function initializeErrorHandling() {
        window.addEventListener('error', function(e) {
            console.error('JavaScript error:', e.error);
            showNotification('An error occurred. Please refresh the page.', 'error');
        });

        window.addEventListener('unhandledrejection', function(e) {
            console.error('Unhandled promise rejection:', e.reason);
            showNotification('Something went wrong. Please try again.', 'error');
        });
    }

    // Emotion-based background changes
    window.updateBackgroundByEmotion = function(emotion) {
        const body = document.body;
        const colors = {
            happy: '#39FF14',
            neutral: '#00BFFF',
            angry: '#FF0000',
            surprise: '#FFFF00',
            sad: '#800080',
            fear: '#FFA500',
            disgust: '#8B4513'
        };
        const color = colors[emotion] || '#1E1E1E';
        body.style.background = `linear-gradient(135deg, #0F0F0F 0%, ${color}22 100%)`;
    };

    // Socket.IO event handlers
    socket.on('emotion_detected', function(data) {
        console.log('Emotion detected:', data);
        updateBackgroundByEmotion(data.emotion);
        showNotification(`Detected: ${data.emotion} (${(data.confidence * 100).toFixed(1)}% confidence)`, 'info');
    });

    socket.on('connect', function() {
        console.log('Connected to server');
    });

    socket.on('disconnect', function() {
        console.log('Disconnected from server');
        showNotification('Connection lost. Some features may not work.', 'warning');
    });
});

// Utility functions
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `notification ${type} fixed top-4 right-4 z-50 px-4 py-2 rounded-lg shadow-lg transition-all duration-300 transform translate-x-full`;

    const colors = {
        info: 'bg-blue-600 text-white',
        success: 'bg-green-600 text-white',
        warning: 'bg-yellow-600 text-black',
        error: 'bg-red-600 text-white'
    };

    notification.classList.add(...colors[type].split(' '));
    notification.textContent = message;
    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
        notification.classList.remove('translate-x-full');
    }, 100);

    // Auto remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

function startVoiceCommand() {
    if (!window.voiceSupported) {
        showNotification('Voice recognition not supported in this browser.', 'error');
        return;
    }

    if ('webkitSpeechRecognition' in window) {
        const recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = function() {
            showNotification('Listening for voice command...', 'info');
        };

        recognition.onresult = function(event) {
            const command = event.results[0][0].transcript;
            showNotification(`Heard: "${command}"`, 'success');
            window.handleVoiceCommand(command);
        };

        recognition.onerror = function(event) {
            showNotification('Voice recognition error. Please try again.', 'error');
        };

        recognition.onend = function() {
            // Recognition ended
        };

        recognition.start();
    }
}

function showTooltip(event) {
    const element = event.target;
    const title = element.getAttribute('data-original-title');
    if (!title) return;

    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip fixed z-50 px-2 py-1 bg-gray-800 text-white text-sm rounded shadow-lg pointer-events-none';
    tooltip.textContent = title;
    document.body.appendChild(tooltip);

    const rect = element.getBoundingClientRect();
    tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
    tooltip.style.top = rect.top - tooltip.offsetHeight - 5 + 'px';

    element._tooltip = tooltip;
}

function hideTooltip(event) {
    const element = event.target;
    if (element._tooltip) {
        document.body.removeChild(element._tooltip);
        element._tooltip = null;
    }
}

function loadAccessibilitySettings() {
    const fontSize = localStorage.getItem('fontSize');
    const theme = localStorage.getItem('theme');
    const animationSpeed = localStorage.getItem('animationSpeed');

    if (fontSize) {
        document.body.style.fontSize = fontSize + 'px';
    }

    if (theme) {
        document.body.className = theme + '-theme';
    }

    if (animationSpeed) {
        document.documentElement.style.setProperty('--animation-speed', animationSpeed + 's');
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for use in other modules
window.showNotification = showNotification;
window.startVoiceCommand = startVoiceCommand;
window.debounce = debounce;
