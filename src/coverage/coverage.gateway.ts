import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { CoverageSummary } from './coverage.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/coverage',
})
export class CoverageGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(CoverageGateway.name);
  private connectedClients = new Map<
    string,
    { socket: Socket; subscriptions: Set<string> }
  >();

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, {
      socket: client,
      subscriptions: new Set(),
    });
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('subscribe-coverage')
  handleSubscription(
    @MessageBody() data: { prNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      return { error: 'Client not found' };
    }

    clientData.subscriptions.add(data.prNumber);
    this.logger.log(`Client ${client.id} subscribed to PR ${data.prNumber}`);

    return {
      event: 'subscribed',
      data: `Subscribed to PR ${data.prNumber}`,
      prNumber: data.prNumber,
    };
  }

  @SubscribeMessage('unsubscribe-coverage')
  handleUnsubscription(
    @MessageBody() data: { prNumber: string },
    @ConnectedSocket() client: Socket,
  ) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      return { error: 'Client not found' };
    }

    clientData.subscriptions.delete(data.prNumber);
    this.logger.log(
      `Client ${client.id} unsubscribed from PR ${data.prNumber}`,
    );

    return {
      event: 'unsubscribed',
      data: `Unsubscribed from PR ${data.prNumber}`,
      prNumber: data.prNumber,
    };
  }

  @SubscribeMessage('get-active-subscriptions')
  handleGetSubscriptions(@ConnectedSocket() client: Socket) {
    const clientData = this.connectedClients.get(client.id);
    if (!clientData) {
      return { error: 'Client not found' };
    }

    return {
      event: 'active-subscriptions',
      data: Array.from(clientData.subscriptions),
    };
  }

  broadcastCoverageUpdate(prNumber: string, coverage: CoverageSummary) {
    const message = {
      event: 'coverage-update',
      prNumber,
      coverage,
      timestamp: new Date().toISOString(),
    };

    // Send to all clients subscribed to this PR
    this.connectedClients.forEach((clientData, clientId) => {
      if (clientData.subscriptions.has(prNumber)) {
        clientData.socket.emit('coverage-update', message);
        this.logger.log(
          `Sent coverage update for PR ${prNumber} to client ${clientId}`,
        );
      }
    });

    // Also broadcast to general coverage room
    this.server.emit('global-coverage-update', message);
  }

  broadcastPRStatusUpdate(
    prNumber: string,
    status: 'opened' | 'closed' | 'merged',
    details?: any,
  ) {
    const message = {
      event: 'pr-status-update',
      prNumber,
      status,
      details,
      timestamp: new Date().toISOString(),
    };

    this.server.emit('pr-status-update', message);
    this.logger.log(`Broadcasted PR status update: PR ${prNumber} ${status}`);
  }

  getConnectedClientsCount(): number {
    return this.connectedClients.size;
  }

  getSubscriptionsCount(): number {
    let totalSubscriptions = 0;
    this.connectedClients.forEach((clientData) => {
      totalSubscriptions += clientData.subscriptions.size;
    });
    return totalSubscriptions;
  }
}
