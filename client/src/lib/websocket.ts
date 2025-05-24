// Sistema WebSocket per comunicazione in tempo reale con il bot Discord
let socket: WebSocket | null = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 5;
const reconnectDelay = 3000;

export interface WebSocketMessage {
  type: string;
  message?: string;
  data?: any;
  timestamp?: string;
  user?: any;
  action?: string;
  target?: string;
  users?: string;
  score?: number;
}

type MessageHandler = (message: WebSocketMessage) => void;
const messageHandlers = new Set<MessageHandler>();

export function connectWebSocket(): Promise<WebSocket> {
  return new Promise((resolve, reject) => {
    try {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      console.log('🌸 Connettendo WebSocket a:', wsUrl);
      socket = new WebSocket(wsUrl);
      
      socket.onopen = () => {
        console.log('🌸 WebSocket connesso con successo!');
        reconnectAttempts = 0;
        resolve(socket!);
      };
      
      socket.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          console.log('📨 Messaggio WebSocket ricevuto:', message);
          
          // Notifica tutti gli handlers registrati
          messageHandlers.forEach(handler => {
            try {
              handler(message);
            } catch (error) {
              console.error('Errore in message handler:', error);
            }
          });
        } catch (error) {
          console.error('Errore parsing messaggio WebSocket:', error);
        }
      };
      
      socket.onclose = (event) => {
        console.log('🌸 WebSocket disconnesso:', event.code, event.reason);
        socket = null;
        
        // Auto-reconnect se non è stata una disconnessione intenzionale
        if (event.code !== 1000 && reconnectAttempts < maxReconnectAttempts) {
          reconnectAttempts++;
          console.log(`🔄 Tentativo di riconnessione ${reconnectAttempts}/${maxReconnectAttempts}...`);
          setTimeout(() => {
            connectWebSocket();
          }, reconnectDelay);
        }
      };
      
      socket.onerror = (error) => {
        console.error('❌ Errore WebSocket:', error);
        reject(error);
      };
      
    } catch (error) {
      console.error('❌ Errore creazione WebSocket:', error);
      reject(error);
    }
  });
}

export function sendWebSocketMessage(message: WebSocketMessage) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
    console.log('📤 Messaggio WebSocket inviato:', message);
  } else {
    console.warn('⚠️ WebSocket non connesso, impossibile inviare messaggio');
    // Prova a riconnettere
    connectWebSocket();
  }
}

export function addMessageHandler(handler: MessageHandler) {
  messageHandlers.add(handler);
}

export function removeMessageHandler(handler: MessageHandler) {
  messageHandlers.delete(handler);
}

export function isWebSocketConnected(): boolean {
  return socket !== null && socket.readyState === WebSocket.OPEN;
}

export function disconnectWebSocket() {
  if (socket) {
    socket.close(1000, 'Disconnessione intenzionale');
    socket = null;
  }
}

// Hook personalizzato per React
import { useEffect, useState } from 'react';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  
  useEffect(() => {
    const handler = (message: WebSocketMessage) => {
      setLastMessage(message);
    };
    
    addMessageHandler(handler);
    
    // Connetti automaticamente
    connectWebSocket()
      .then(() => setIsConnected(true))
      .catch(() => setIsConnected(false));
    
    // Cleanup
    return () => {
      removeMessageHandler(handler);
    };
  }, []);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setIsConnected(isWebSocketConnected());
    }, 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  return {
    isConnected,
    lastMessage,
    sendMessage: sendWebSocketMessage,
    connect: connectWebSocket,
    disconnect: disconnectWebSocket
  };
}

// Funzioni helper per tipi specifici di messaggi
export function sendDashboardRequest(data?: any) {
  sendWebSocketMessage({
    type: 'dashboard_request',
    data,
    timestamp: new Date().toISOString()
  });
}

export function sendModerationAction(action: string, target: string) {
  sendWebSocketMessage({
    type: 'moderation_action',
    action,
    target,
    timestamp: new Date().toISOString()
  });
}

export function sendAffinitaUpdate(users: string, score: number) {
  sendWebSocketMessage({
    type: 'affinita_update',
    users,
    score,
    timestamp: new Date().toISOString()
  });
}