// Friday - AI Study Companion Voice System
let fridayRecognition = null;
let isFridayActive = false;
let isListening = false;
let commandBuffer = [];
let lastCommandTime = 0;
const COMMAND_TIMEOUT = 3000; // 3 seconds to consider commands separate

function initFridayVoiceSystem() {
    // Check for speech recognition support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        console.warn('Speech recognition not supported');
        showFridayMessage('Voice commands not supported in this browser. Please use Chrome or Edge.', 'error');
        return;
    }

    try {
        fridayRecognition = new SpeechRecognition();
        fridayRecognition.continuous = true; // Always listening like Friday
        fridayRecognition.interimResults = true; // Get interim results for better UX
        fridayRecognition.lang = 'en-US';
        fridayRecognition.maxAlternatives = 3; // Multiple alternatives for better accuracy

        fridayRecognition.onstart = function() {
            isFridayActive = true;
            isListening = true;
            console.log('🎙️ Friday is listening...');
            showFridayMessage('🎙️ Friday is listening...', 'listening');
        };

        fridayRecognition.onresult = function(event) {
            const results = event.results;
            const lastResult = results[results.length - 1];

            if (lastResult.isFinal) {
                const transcript = lastResult[0].transcript.toLowerCase().trim();
                console.log('🎯 Heard:', transcript);

                // Process the command
                processFridayCommand(transcript);
            } else {
                // Interim result - show listening feedback
                const interimTranscript = lastResult[0].transcript.toLowerCase().trim();
                if (interimTranscript.length > 0) {
                    showFridayMessage(`🎙️ "${interimTranscript}"`, 'interim');
                }
            }
        };

        fridayRecognition.onerror = function(event) {
            console.error('Voice recognition error:', event.error);

            // Only show errors for serious issues, not normal operation
            if (event.error === 'not-allowed') {
                showFridayMessage('❌ Microphone access denied. Please allow microphone access.', 'error');
                isFridayActive = false;
            } else if (event.error === 'network') {
                showFridayMessage('🌐 Network error. Voice commands may not work.', 'warning');
            } else if (event.error === 'audio-capture') {
                showFridayMessage('🎤 No microphone detected.', 'error');
                isFridayActive = false;
            }
            // Ignore 'no-speech' and 'aborted' errors as they're normal
        };

        fridayRecognition.onend = function() {
            isListening = false;
            console.log('Voice recognition ended');

            // Auto-restart Friday unless manually stopped
            if (isFridayActive && !window.fridayManuallyStopped) {
                setTimeout(() => {
                    if (isFridayActive && !isListening) {
                        startFridayListening();
                    }
                }, 500); // Quick restart
            } else {
                showFridayMessage('🔇 Friday stopped listening', 'stopped');
            }
        };

        // Start Friday immediately
        startFridayListening();

    } catch (error) {
        console.error('Error initializing Friday:', error);
        showFridayMessage('❌ Failed to initialize voice system', 'error');
    }
}

function startFridayListening() {
    if (fridayRecognition && !isListening) {
        try {
            window.fridayManuallyStopped = false;
            fridayRecognition.start();
        } catch (error) {
            console.error('Error starting Friday:', error);
            showFridayMessage('❌ Failed to start voice recognition', 'error');
        }
    }
}

function stopFridayListening() {
    if (fridayRecognition && isListening) {
        try {
            window.fridayManuallyStopped = true;
            fridayRecognition.stop();
        } catch (error) {
            console.error('Error stopping Friday:', error);
        }
    }
}

function processFridayCommand(transcript) {
    // Check if it's a new command or continuation
    const now = Date.now();
    if (now - lastCommandTime > COMMAND_TIMEOUT) {
        commandBuffer = []; // Start new command
    }
    lastCommandTime = now;

    commandBuffer.push(transcript);
    const fullCommand = commandBuffer.join(' ').toLowerCase().trim();

    console.log('Processing command:', fullCommand);

    // Friday wake words (more flexible)
    const wakeWords = ['hey friday', 'friday', 'hey ai', 'ai', 'ok friday', 'hi friday'];
    const hasWakeWord = wakeWords.some(word => fullCommand.includes(word));

    if (hasWakeWord) {
        // Extract command after wake word
        let command = fullCommand;
        wakeWords.forEach(word => {
            command = command.replace(word, '').trim();
        });

        console.log('🎯 Friday command:', command);
        executeFridayCommand(command);
    } else {
        // No wake word - could be direct command or ignore
        // For Friday-like experience, try to process anyway if it sounds like a command
        if (isLikelyCommand(fullCommand)) {
            console.log('🎯 Direct command detected:', fullCommand);
            executeFridayCommand(fullCommand);
        }
    }
}

function isLikelyCommand(text) {
    // Check if text contains command-like words
    const commandWords = ['go', 'open', 'start', 'stop', 'show', 'generate', 'export', 'read', 'send', 'detect', 'quit', 'exit', 'ask', 'tell', 'help'];
    return commandWords.some(word => text.includes(word)) && text.length > 3;
}

function executeFridayCommand(command) {
    console.log('Executing Friday command:', command);

    // Special chat activation command
    if (command.includes('answer me') || command.includes('talk to me') || command.includes('help me')) {
        if (window.fridayChatWidget) {
            showFridayMessage('💬 Opening AI assistant...', 'action');
            window.fridayChatWidget.show();
        } else {
            showFridayMessage('💬 AI assistant not available on this page', 'warning');
        }
        commandBuffer = [];
        return;
    }

    // Check for "Friday, answer me" specifically
    if (command.includes('friday') && command.includes('answer me')) {
        if (window.fridayChatWidget) {
            showFridayMessage('💬 Opening AI assistant...', 'action');
            window.fridayChatWidget.show();
        } else {
            showFridayMessage('💬 AI assistant not available on this page', 'warning');
        }
        commandBuffer = [];
        return;
    }

    // Navigation commands
    if (command.includes('go home') || command.includes('home page') || command.includes('main page')) {
        showFridayMessage('🏠 Going home...', 'action');
        setTimeout(() => window.location.href = '/', 500);
    }
    else if (command.includes('emotion detector') || command.includes('detect emotion') || command.includes('start detection')) {
        showFridayMessage('📹 Opening emotion detector...', 'action');
        setTimeout(() => window.location.href = '/detector', 500);
    }
    else if (command.includes('chat') || command.includes('talk') || command.includes('ai helper') || command.includes('ask question')) {
        showFridayMessage('💬 Opening AI chat...', 'action');
        setTimeout(() => window.location.href = '/chat', 500);
    }
    else if (command.includes('analytics') || command.includes('dashboard') || command.includes('stats') || command.includes('show stats')) {
        showFridayMessage('📊 Opening analytics...', 'action');
        setTimeout(() => window.location.href = '/dashboard', 500);
    }
    else if (command.includes('motivation') || command.includes('motivate') || command.includes('inspire')) {
        showFridayMessage('🎯 Opening motivation zone...', 'action');
        setTimeout(() => window.location.href = '/motivation', 500);
    }
    else if (command.includes('learning') || command.includes('quiz') || command.includes('take quiz') || command.includes('study')) {
        showFridayMessage('📚 Opening learning hub...', 'action');
        setTimeout(() => window.location.href = '/learning', 500);
    }
    else if (command.includes('settings') || command.includes('preferences') || command.includes('config')) {
        showFridayMessage('⚙️ Opening settings...', 'action');
        setTimeout(() => window.location.href = '/settings', 500);
    }

    // Action commands
    else if (command.includes('daily report') || command.includes('show report') || command.includes('report')) {
        if (window.showDailyReport) {
            showFridayMessage('📈 Generating daily report...', 'action');
            window.showDailyReport();
        } else {
            showFridayMessage('📈 Daily report not available here', 'warning');
        }
    }
    else if (command.includes('stop voice') || command.includes('shut up') || command.includes('be quiet') || command.includes('stop listening')) {
        showFridayMessage('🔇 Stopping voice recognition...', 'action');
        stopFridayListening();
    }
    else if (command.includes('start voice') || command.includes('wake up') || command.includes('listen')) {
        showFridayMessage('🎙️ Starting voice recognition...', 'action');
        startFridayListening();
    }

    // Page-specific commands
    else if (window.location.pathname === '/chat') {
        handleChatCommands(command);
    }
    else if (window.location.pathname === '/detector') {
        handleDetectorCommands(command);
    }
    else if (window.location.pathname === '/learning') {
        handleLearningCommands(command);
    }
    else if (window.location.pathname === '/dashboard') {
        handleDashboardCommands(command);
    }
    else if (window.location.pathname === '/settings') {
        handleSettingsCommands(command);
    }
    else if (window.location.pathname === '/motivation') {
        handleMotivationCommands(command);
    }

    else {
        // Unknown command - offer to use AI assistant
        showFridayMessage(`❓ I didn't understand: "${command}". Say "Friday, answer me" to chat with AI assistant.`, 'error');
    }

    // Clear command buffer after processing
    commandBuffer = [];
}

function handleChatCommands(command) {
    if (command.includes('send message') || command.includes('ask question') || command.includes('new message')) {
        if (window.voiceInputForChat) {
            showFridayMessage('🎙️ Ready for your message...', 'listening');
            window.voiceInputForChat();
        }
    }
    else if (command.includes('read last') || command.includes('read answer') || command.includes('read message')) {
        if (window.readLastMessage) {
            showFridayMessage('📖 Reading last message...', 'action');
            window.readLastMessage();
        }
    }
    else if (command.includes('stop reading')) {
        if (window.stopReading) {
            showFridayMessage('🔇 Stopping reading...', 'action');
            window.stopReading();
        }
    }
    else if (command.includes('ask') || command.includes('tell me') || command.includes('what') || command.includes('how') || command.includes('why')) {
        // Direct question - send to chat
        if (window.sendChatMessage) {
            showFridayMessage('💭 Sending your question...', 'action');
            window.sendChatMessage(command);
        }
    }
}

function handleDetectorCommands(command) {
    if (command.includes('start detection') || command.includes('begin') || command.includes('go')) {
        if (window.startEmotionDetection) {
            showFridayMessage('📹 Starting emotion detection...', 'action');
            window.startEmotionDetection();
        }
    }
    else if (command.includes('stop detection') || command.includes('end') || command.includes('quit')) {
        if (window.stopEmotionDetection) {
            showFridayMessage('⏹️ Stopping emotion detection...', 'action');
            window.stopEmotionDetection();
        }
    }
}

function handleLearningCommands(command) {
    if (command.includes('generate quiz') || command.includes('new quiz') || command.includes('create quiz')) {
        if (window.generateQuiz) {
            showFridayMessage('🧠 Generating new quiz...', 'action');
            window.generateQuiz();
        }
    }
    else if (command.includes('answer') || command.includes('respond')) {
        const inputs = document.querySelectorAll('input[type="text"]');
        if (inputs.length > 0) {
            showFridayMessage('✍️ Ready for your answer...', 'listening');
            inputs[0].focus();
        }
    }
}

function handleDashboardCommands(command) {
    if (command.includes('export') || command.includes('download') || command.includes('save')) {
        if (window.exportData) {
            showFridayMessage('💾 Exporting data...', 'action');
            window.exportData();
        }
    }
    else if (command.includes('read stats') || command.includes('tell stats') || command.includes('stats')) {
        if (window.announceStats) {
            showFridayMessage('📊 Reading statistics...', 'action');
            window.announceStats();
        }
    }
}

function handleSettingsCommands(command) {
    if (command.includes('test voice') || command.includes('voice synthesis')) {
        if (window.testVoiceSynthesis) {
            window.testVoiceSynthesis();
        }
    }
    else if (command.includes('test recognition') || command.includes('voice recognition')) {
        if (window.testVoiceRecognition) {
            window.testVoiceRecognition();
        }
    }
    else if (command.includes('change theme') || command.includes('switch theme')) {
        if (command.includes('dark') || command.includes('normal')) {
            if (window.changeTheme) {
                window.changeTheme('normal');
            }
        }
        else if (command.includes('high contrast') || command.includes('contrast')) {
            if (window.changeTheme) {
                window.changeTheme('high');
            }
        }
        else if (command.includes('colorblind') || command.includes('color blind')) {
            if (window.changeTheme) {
                window.changeTheme('colorblind');
            }
        }
    }
    else if (command.includes('calibrate') || command.includes('calibration')) {
        if (window.calibrateDetection) {
            window.calibrateDetection();
        }
    }
    else if (command.includes('export data') || command.includes('export')) {
        if (window.exportSettingsData) {
            window.exportSettingsData();
        }
    }
    else if (command.includes('clear data') || command.includes('clear all')) {
        if (window.clearAllData) {
            window.clearAllData();
        }
    }
    else if (command.includes('font size') || command.includes('font')) {
        // Handle font size adjustments
        if (command.includes('increase') || command.includes('bigger') || command.includes('larger')) {
            const slider = document.getElementById('fontSizeSlider');
            if (slider) {
                const currentValue = parseInt(slider.value);
                const newValue = Math.min(currentValue + 2, 24);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`🔤 Font size increased to ${newValue}px`, 'success');
            }
        }
        else if (command.includes('decrease') || command.includes('smaller')) {
            const slider = document.getElementById('fontSizeSlider');
            if (slider) {
                const currentValue = parseInt(slider.value);
                const newValue = Math.max(currentValue - 2, 12);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`🔤 Font size decreased to ${newValue}px`, 'success');
            }
        }
    }
    else if (command.includes('animation speed') || command.includes('animation')) {
        if (command.includes('faster') || command.includes('increase')) {
            const slider = document.getElementById('animationSpeedSlider');
            if (slider) {
                const currentValue = parseFloat(slider.value);
                const newValue = Math.min(currentValue + 0.2, 2);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`⚡ Animation speed increased to ${newValue}x`, 'success');
            }
        }
        else if (command.includes('slower') || command.includes('decrease')) {
            const slider = document.getElementById('animationSpeedSlider');
            if (slider) {
                const currentValue = parseFloat(slider.value);
                const newValue = Math.max(currentValue - 0.2, 0.5);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`🐌 Animation speed decreased to ${newValue}x`, 'success');
            }
        }
    }
    else if (command.includes('sensitivity') || command.includes('detection sensitivity')) {
        if (command.includes('increase') || command.includes('higher')) {
            const slider = document.getElementById('sensitivitySlider');
            if (slider) {
                const currentValue = parseFloat(slider.value);
                const newValue = Math.min(currentValue + 0.1, 1);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`🎯 Detection sensitivity increased to ${newValue}`, 'success');
            }
        }
        else if (command.includes('decrease') || command.includes('lower')) {
            const slider = document.getElementById('sensitivitySlider');
            if (slider) {
                const currentValue = parseFloat(slider.value);
                const newValue = Math.max(currentValue - 0.1, 0.1);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`🎯 Detection sensitivity decreased to ${newValue}`, 'success');
            }
        }
    }
    else if (command.includes('confidence') || command.includes('threshold')) {
        if (command.includes('increase') || command.includes('higher')) {
            const slider = document.getElementById('confidenceSlider');
            if (slider) {
                const currentValue = parseFloat(slider.value);
                const newValue = Math.min(currentValue + 0.1, 0.9);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`📊 Confidence threshold increased to ${newValue}`, 'success');
            }
        }
        else if (command.includes('decrease') || command.includes('lower')) {
            const slider = document.getElementById('confidenceSlider');
            if (slider) {
                const currentValue = parseFloat(slider.value);
                const newValue = Math.max(currentValue - 0.1, 0.3);
                slider.value = newValue;
                slider.dispatchEvent(new Event('input'));
                showFridayMessage(`📊 Confidence threshold decreased to ${newValue}`, 'success');
            }
        }
    }
}

function handleMotivationCommands(command) {
    if (command.includes('new quote') || command.includes('get quote') || command.includes('quote')) {
        if (window.getNewQuote) {
            window.getNewQuote();
        }
    }
    else if (command.includes('detect emotion') || command.includes('emotion detection') || command.includes('check emotion')) {
        if (window.detectEmotionForMotivation) {
            window.detectEmotionForMotivation();
        }
    }
}

function showFridayMessage(message, type = 'info') {
    // Remove existing message
    hideFridayMessage();

    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.id = 'fridayMessage';
    messageDiv.className = `fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 max-w-sm text-white font-semibold`;

    // Style based on type
    switch(type) {
        case 'listening':
            messageDiv.className += ' bg-blue-600';
            break;
        case 'action':
            messageDiv.className += ' bg-green-600';
            break;
        case 'error':
            messageDiv.className += ' bg-red-600';
            break;
        case 'warning':
            messageDiv.className += ' bg-yellow-600';
            break;
        case 'stopped':
            messageDiv.className += ' bg-gray-600';
            break;
        case 'interim':
            messageDiv.className += ' bg-purple-600';
            break;
        case 'success':
            messageDiv.className += ' bg-green-600';
            break;
        default:
            messageDiv.className += ' bg-gray-800';
    }

    messageDiv.innerHTML = `
        <div class="flex items-center">
            <span class="mr-2">${message}</span>
        </div>
    `;

    document.body.appendChild(messageDiv);

    // Auto-hide based on type
    let hideDelay = 3000;
    if (type === 'error' || type === 'listening') {
        hideDelay = 5000;
    } else if (type === 'interim') {
        hideDelay = 1000; // Interim messages hide quickly
    }

    setTimeout(() => {
        hideFridayMessage();
    }, hideDelay);
}

function hideFridayMessage() {
    const messageDiv = document.getElementById('fridayMessage');
    if (messageDiv) {
        messageDiv.remove();
    }
}

// Initialize Friday on page load
document.addEventListener('DOMContentLoaded', function() {
    initFridayVoiceSystem();
});

// Global functions for manual control
window.startFriday = startFridayListening;
window.stopFriday = stopFridayListening;
window.hideFridayMessage = hideFridayMessage;
