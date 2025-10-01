import React from 'react';
import { SecurityEvent } from '../types';
interface ChatInterfaceProps {
    isConnected: boolean;
    sendMessage: (message: string | object) => void;
    threats: SecurityEvent[];
}
declare const ChatInterface: React.FC<ChatInterfaceProps>;
export default ChatInterface;
//# sourceMappingURL=ChatInterface.d.ts.map