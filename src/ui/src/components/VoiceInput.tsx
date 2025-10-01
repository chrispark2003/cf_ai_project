import React, { useState, useEffect, useRef } from 'react';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  onCommand: (command: string) => void;
  isEnabled: boolean;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({ onTranscript, onCommand, isEnabled }) => {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isWakeWordActive, setIsWakeWordActive] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Check for browser support
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setError('Voice input not supported in this browser');
      return;
    }

    // Initialize Speech Recognition
    const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognitionAPI();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      console.log('[VoiceInput] Speech recognition started');
      setIsListening(true);
      setError(null);
    };

    recognition.onend = () => {
      console.log('[VoiceInput] Speech recognition ended');
      setIsListening(false);
      setInterimTranscript('');
    };

    recognition.onerror = (event: any) => {
      console.error('[VoiceInput] Speech recognition error:', event.error);

      if (event.error === 'no-speech') {
        setError('No speech detected. Please try again.');
      } else if (event.error === 'audio-capture') {
        setError('Microphone not available. Please check permissions.');
      } else if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow microphone access.');
      } else {
        setError(`Voice input error: ${event.error}`);
      }

      setIsListening(false);
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          final += transcript;
        } else {
          interim += transcript;
        }
      }

      if (interim) {
        setInterimTranscript(interim);
        console.log('[VoiceInput] Interim:', interim);
      }

      if (final) {
        console.log('[VoiceInput] Final transcript:', final);
        handleTranscript(final);
        setInterimTranscript('');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const handleTranscript = (transcript: string) => {
    const lowerTranscript = transcript.toLowerCase().trim();

    // Check for wake word
    if (lowerTranscript.includes('netsentinel') || lowerTranscript.includes('net sentinel')) {
      console.log('[VoiceInput] Wake word detected');
      setIsWakeWordActive(true);

      // Extract command after wake word
      const wakeWordPattern = /(netsentinel|net sentinel)[,\s]+(.*)/i;
      const match = lowerTranscript.match(wakeWordPattern);

      if (match && match[2]) {
        const command = match[2].trim();
        console.log('[VoiceInput] Command:', command);
        onCommand(command);
      }

      // Reset wake word state after 3 seconds
      setTimeout(() => setIsWakeWordActive(false), 3000);
      return;
    }

    // If wake word was recently active, treat as command
    if (isWakeWordActive) {
      onCommand(lowerTranscript);
    } else {
      // Otherwise, just pass the transcript
      onTranscript(transcript);
    }
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      setError('Speech recognition not initialized');
      return;
    }

    try {
      recognitionRef.current.start();
      console.log('[VoiceInput] Starting speech recognition');
    } catch (error) {
      console.error('[VoiceInput] Error starting recognition:', error);
      setError('Failed to start voice input');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      console.log('[VoiceInput] Stopping speech recognition');
    }
  };

  if (!isEnabled) {
    return null;
  }

  return (
    <div className="voice-input-container">
      <div className="voice-controls">
        {!isListening ? (
          <button
            onClick={startListening}
            className="voice-button start"
            title="Start voice input"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <line x1="12" y1="19" x2="12" y2="23" strokeWidth="2" strokeLinecap="round"/>
              <line x1="8" y1="23" x2="16" y2="23" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span>Start Voice Input</span>
          </button>
        ) : (
          <button
            onClick={stopListening}
            className="voice-button stop"
            title="Stop voice input"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="12" r="10" fill="red"/>
              <rect x="8" y="8" width="8" height="8" fill="white"/>
            </svg>
            <span>Stop Voice Input</span>
          </button>
        )}
      </div>

      {isListening && (
        <div className="voice-status">
          <div className="listening-indicator">
            <span className="pulse"></span>
            Listening...
          </div>
          {interimTranscript && (
            <div className="interim-transcript">
              {interimTranscript}
            </div>
          )}
          {isWakeWordActive && (
            <div className="wake-word-active">
              Wake word detected - Command ready
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="voice-error">
          {error}
        </div>
      )}

      <div className="voice-help">
        <p><strong>Voice Commands:</strong></p>
        <ul>
          <li>"NetSentinel, show me threats from the last hour"</li>
          <li>"NetSentinel, check IP 192.168.1.100"</li>
          <li>"NetSentinel, what's the current security status?"</li>
          <li>"NetSentinel, block IP [address]"</li>
        </ul>
      </div>

      <style>{`
        .voice-input-container {
          padding: 1rem;
          border: 1px solid #333;
          border-radius: 8px;
          background: #1a1a1a;
          margin-bottom: 1rem;
        }

        .voice-controls {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .voice-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 6px;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .voice-button.start {
          background: #0066cc;
          color: white;
        }

        .voice-button.start:hover {
          background: #0052a3;
        }

        .voice-button.stop {
          background: #cc0000;
          color: white;
        }

        .voice-button.stop:hover {
          background: #a30000;
        }

        .voice-status {
          padding: 1rem;
          background: #252525;
          border-radius: 6px;
          margin-bottom: 1rem;
        }

        .listening-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 600;
          color: #00ff88;
        }

        .pulse {
          display: inline-block;
          width: 12px;
          height: 12px;
          background: #00ff88;
          border-radius: 50%;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.5;
            transform: scale(1.2);
          }
        }

        .interim-transcript {
          margin-top: 0.5rem;
          padding: 0.5rem;
          background: #333;
          border-radius: 4px;
          color: #ccc;
          font-style: italic;
        }

        .wake-word-active {
          margin-top: 0.5rem;
          padding: 0.5rem;
          background: #0066cc;
          border-radius: 4px;
          color: white;
          font-weight: 600;
        }

        .voice-error {
          padding: 0.75rem;
          background: #cc0000;
          color: white;
          border-radius: 6px;
          margin-bottom: 1rem;
        }

        .voice-help {
          padding: 1rem;
          background: #252525;
          border-radius: 6px;
          font-size: 0.9rem;
        }

        .voice-help p {
          margin: 0 0 0.5rem 0;
          color: #00ff88;
        }

        .voice-help ul {
          margin: 0;
          padding-left: 1.5rem;
          color: #ccc;
        }

        .voice-help li {
          margin: 0.25rem 0;
        }
      `}</style>
    </div>
  );
};