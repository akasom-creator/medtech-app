import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_WEBSOCKET_URL || 'ws://localhost:5000';

class SocketClient {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  connect(token: string): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    this.socket.on('connect', () => {
      console.log('✅ Socket connected');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.reconnectAttempts++;

      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
        this.socket?.disconnect();
      }
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  // Presence
  updatePresenceStatus(status: 'online' | 'offline' | 'busy'): void {
    this.socket?.emit('presence:status', { status });
  }

  onPresenceUpdate(callback: (data: any) => void): void {
    this.socket?.on('presence:update', callback);
  }

  // Chat
  sendMessage(toUserId: string, content: string, attachments?: any[]): void {
    this.socket?.emit('chat:message', { toUserId, content, attachments });
  }

  onChatMessage(callback: (message: any) => void): void {
    this.socket?.on('chat:message', callback);
  }

  sendTyping(toUserId: string, isTyping: boolean): void {
    this.socket?.emit('chat:typing', { toUserId, isTyping });
  }

  onTyping(callback: (data: any) => void): void {
    this.socket?.on('chat:typing', callback);
  }

  // Emergency
  onEmergencyReported(callback: (emergency: any) => void): void {
    this.socket?.on('emergency:reported', callback);
  }

  onEmergencyUpdate(callback: (data: any) => void): void {
    this.socket?.on('emergency:update', callback);
  }

  emitEmergencyUpdate(emergencyId: string, status: string, details?: any): void {
    this.socket?.emit('emergency:update', { emergencyId, status, details });
  }

  // Driver
  updateDriverLocation(lat: number, lng: number): void {
    this.socket?.emit('driver:location', { lat, lng });
  }

  onDriverLocation(callback: (data: any) => void): void {
    this.socket?.on('driver:location', callback);
  }

  // Appointment
  onAppointmentUpdated(callback: (appointment: any) => void): void {
    this.socket?.on('appointment:updated', callback);
  }

  emitAppointmentUpdated(appointment: any): void {
    this.socket?.emit('appointment:updated', appointment);
  }

  // Remove listeners
  off(event: string, callback?: any): void {
    this.socket?.off(event, callback);
  }
}

export const socketClient = new SocketClient();
