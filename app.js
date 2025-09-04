const API_KEY = 'AIzaSyBfC4VXcvJKuFyBo1Gh7-T78CSL-HkTN9Y';

import { GoogleGenerativeAI } from "https://esm.run/@google/generative-ai";

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const voiceButton = document.getElementById('voiceButton');
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');

let mediaRecorder = null;
let audioChunks = [];
let isRecording = false;

// Web Speech API support
let recognition;
const synth = window.speechSynthesis;

if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
} else if ('SpeechRecognition' in window) {
    recognition = new SpeechRecognition();
} else {
    console.warn('Speech recognition not supported in this browser.');
}

if (recognition) {
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
}

// Initialize connection
window.onload = function() {
    updateStatus('Connected', true);
};

// Message handling
function sendMessage() {
    const message = messageInput.value.trim();
    if (message) {
        addUserMessage(message);
        messageInput.value = '';

        // Simulate Gemini response
        simulateResponse(message);
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function addUserMessage(text) {
    // Remove empty state if it exists
    const emptyState = messagesContainer.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    const messageElement = document.createElement('div');
    messageElement.className = 'message user';

    const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    messageElement.innerHTML = `
        ${text}
        <div class="timestamp">${timestamp}</div>
    `;

    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addAssistantMessage(text) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message assistant';

    const timestamp = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    // Use markdown-it to render markdown
    const md = window.markdownit();
    const htmlContent = md.render(text);

    messageElement.innerHTML = `
        ${htmlContent}
        <div class="timestamp">${timestamp}</div>
    `;

    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addSystemMessage(text) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message system';
    messageElement.style.backgroundColor = 'var(--bg-secondary)';
    messageElement.style.fontStyle = 'italic';
    messageElement.style.alignSelf = 'center';
    messageElement.style.maxWidth = '70%';
    messageElement.textContent = text;
    messagesContainer.appendChild(messageElement);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function updateStatus(text, connected) {
    statusText.textContent = text;
    if (connected) {
        statusIndicator.classList.add('connected');
    } else {
        statusIndicator.classList.remove('connected');
    }
}

async function simulateResponse(userMessage) {
    try {
        // Call Gemini API
        const result = await model.generateContent(userMessage);
        const response = await result.response;
        const responseText = response.text();

        addAssistantMessage(responseText);

        // Speak the response
        speakResponse(responseText);

    } catch (error) {
        console.error('Error getting response:', error);
        addAssistantMessage('Sorry, there was an error processing your request.');
    }
}

async function speakResponse(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.2;
    utterance.pitch = 0.9;
    utterance.volume = 1;

    // Use selected voice
    const voices = synth.getVoices();
    const voiceSelect = document.getElementById('voiceSelect');
    const selectedVoice = voiceSelect.value;

    // Map to browser voice if available
    if (voices.length > 0) {
        let browserVoice;
        switch (selectedVoice) {
            case 'Aoede':
                browserVoice = voices.find(v => v.name.includes('Female') || v.name.includes('Google'));
                break;
            case 'Charon':
                browserVoice = voices.find(v => v.name.includes('Male') || v.name.includes('Google'));
                break;
            default:
                browserVoice = voices.find(v => v.name.includes('Google')) || voices[0];
        }
        if (browserVoice) {
            utterance.voice = browserVoice;
        }
    }

    synth.speak(utterance);
}

// Voice recording
async function toggleRecording() {
    if (!isRecording) {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorder = new MediaRecorder(stream);
            audioChunks = [];

            mediaRecorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
                processAudio(audioBlob);
            };

            mediaRecorder.start();
            isRecording = true;
            voiceButton.classList.add('recording');

        } catch (error) {
            console.error('Error accessing microphone:', error);
            addSystemMessage('Could not access microphone. Please check permissions.');
        }
    } else {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
        isRecording = false;
        voiceButton.classList.remove('recording');
    }
}

async function processAudio(audioBlob) {
    // Show processing
    const transcriptElement = document.createElement('div');
    transcriptElement.className = 'transcript';
    transcriptElement.textContent = 'Processing audio...';

    const lastMessage = messagesContainer.querySelector('.message:last-child');
    if (lastMessage && lastMessage.classList.contains('user')) {
        lastMessage.appendChild(transcriptElement);
    }

    try {
        // Use Gemini to transcribe the audio
        const uint8Array = new Uint8Array(await audioBlob.arrayBuffer());
        const audioFile = new File([uint8Array], 'recorded.wav', { type: 'audio/wav' });

        const result = await model.generateContent(['Transcribe this audio:', { inlineData: { data: uint8Array, mimeType: 'audio/wav' }}]);
        const response = await result.response;
        const transcript = response.text();

        transcriptElement.textContent = `Transcript: "${transcript}"`;
        addUserMessage(transcript);
        simulateResponse(transcript);

    } catch (error) {
        console.error('Error processing audio:', error);
        transcriptElement.textContent = 'Error processing audio. Please try again.';
    }
}

// Settings
function saveSettings() {
    addSystemMessage('Settings saved successfully!');
}

// Event listeners
sendButton.onclick = sendMessage;

// Make functions global for HTML onclick
window.sendMessage = sendMessage;
window.handleKeyPress = handleKeyPress;
window.toggleRecording = toggleRecording;
window.saveSettings = saveSettings;
