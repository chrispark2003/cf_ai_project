import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { ChatMessage, SecurityEvent } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { VoiceInput } from './VoiceInput';

interface ChatInterfaceProps {
  isConnected: boolean;
  sendMessage: (message: string | object) => void;
  threats: SecurityEvent[];
  messages: ChatMessage[];
  onAddMessage: (message: ChatMessage) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  isConnected,
  sendMessage,
  threats,
  messages,
  onAddMessage
}) => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Stop typing indicator when AI responds
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant') {
        setIsTyping(false);
      }
    }
  }, [messages]);


  const handleSendMessage = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      timestamp: Date.now(),
      role: 'user',
      content: input.trim()
    };

    onAddMessage(userMessage);
    setInput('');
    setIsTyping(true);

    // Send message to SecurityAgent
    sendMessage({
      type: 'chat_message',
      content: input.trim(),
      timestamp: Date.now()
    });
  };


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceTranscript = (text: string) => {
    // Auto-fill the input with voice transcript
    setInput(text);
  };

  const handleVoiceCommand = (command: string) => {
    // Directly send voice command as message
    const userMessage: ChatMessage = {
      id: `user-voice-${Date.now()}`,
      timestamp: Date.now(),
      role: 'user',
      content: command
    };

    onAddMessage(userMessage);

    sendMessage({
      type: 'voice_command',
      content: command
    });

    setIsTyping(true);
  };

  const suggestedQueries = [
    "What threats have we detected in the last hour?",
    "Show me suspicious IP addresses",
    "What's our current security status?",
    "Analyze the latest DDoS attack",
    "Block IP 192.168.1.100",
    "Generate security summary report"
  ];

  const getMessageIcon = (role: ChatMessage['role']) => {
    switch (role) {
      case 'user':
        return <User className="w-5 h-5" />;
      case 'assistant':
        return <Bot className="w-5 h-5 text-primary-400" />;
      case 'system':
        return <AlertCircle className="w-5 h-5 text-amber-400" />;
    }
  };

  const getConnectionStatusIcon = () => {
    if (isConnected) {
      return <CheckCircle className="w-4 h-4 text-green-400" />;
    }
    return <AlertCircle className="w-4 h-4 text-red-400" />;
  };

  return (
    <div className="flex flex-col h-full bg-dashboard-bg">
      {/* Chat Header */}
      <div className="card m-4 mb-0 p-4 border-b border-dashboard-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">NetSentinel AI Assistant</h2>
              <div className="flex items-center space-x-2 text-sm text-dashboard-muted">
                {getConnectionStatusIcon()}
                <span>
                  {isConnected ? 'Connected to SecurityAgent' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={`px-4 py-2 rounded-lg transition-colors ${
              voiceEnabled
                ? 'bg-primary-600 text-white'
                : 'bg-dashboard-border text-dashboard-muted hover:bg-dashboard-hover'
            }`}
            title={voiceEnabled ? 'Disable voice input' : 'Enable voice input'}
          >
            {voiceEnabled ? 'Voice: ON' : 'Voice: OFF'}
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-dashboard-panel border border-dashboard-border flex items-center justify-center">
              {getMessageIcon(message.role)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-sm font-medium">
                  {message.role === 'user' ? 'You' :
                   message.role === 'assistant' ? 'NetSentinel AI' : 'System'}
                </span>
                <span className="text-xs text-dashboard-muted">
                  {formatDistanceToNow(message.timestamp, { addSuffix: true })}
                </span>
                {message.metadata?.confidence && (
                  <span className="text-xs bg-green-900/50 text-green-300 px-2 py-1 rounded">
                    {Math.round(message.metadata.confidence * 100)}% confidence
                  </span>
                )}
              </div>

              <div className={`p-3 rounded-lg ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white ml-8'
                  : message.role === 'assistant'
                  ? 'bg-dashboard-panel border border-dashboard-border'
                  : 'bg-amber-900/30 border border-amber-700 text-amber-200'
              }`}>
                <p className="whitespace-pre-wrap">{message.content}</p>

                {message.metadata?.actionTaken && (
                  <div className="mt-2 p-2 bg-green-900/50 border border-green-700 rounded text-green-300 text-sm">
                    <strong>Action Taken:</strong> {message.metadata.actionTaken}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-dashboard-panel border border-dashboard-border flex items-center justify-center">
              <Bot className="w-5 h-5 text-primary-400" />
            </div>
            <div className="flex-1">
              <div className="bg-dashboard-panel border border-dashboard-border p-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-dashboard-muted animate-spin" />
                  <span className="text-dashboard-muted">NetSentinel is analyzing...</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Queries */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-sm text-dashboard-muted mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {suggestedQueries.map((query, index) => (
              <button
                key={index}
                onClick={() => setInput(query)}
                className="text-xs bg-dashboard-panel border border-dashboard-border px-3 py-1 rounded-full hover:bg-dashboard-border transition-colors"
              >
                {query}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Voice Input Section */}
      {voiceEnabled && (
        <div className="px-4">
          <VoiceInput
            onTranscript={handleVoiceTranscript}
            onCommand={handleVoiceCommand}
            isEnabled={voiceEnabled}
          />
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-dashboard-border">
        <div className="flex items-end space-x-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask NetSentinel about security threats, system status, or request actions..."
              className="w-full p-3 bg-dashboard-panel border border-dashboard-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              rows={input.split('\n').length || 1}
              maxLength={1000}
            />
            <div className="absolute bottom-2 right-2 text-xs text-dashboard-muted">
              {input.length}/1000
            </div>
          </div>


          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || !isConnected}
            className="p-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            title="Send message"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>

        {!isConnected && (
          <p className="text-xs text-red-400 mt-2">
            WARNING: Not connected to SecurityAgent. Messages will be processed in demo mode.
          </p>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;