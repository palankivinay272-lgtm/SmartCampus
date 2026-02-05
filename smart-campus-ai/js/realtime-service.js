/**
 * Real-time WebSocket Service for Smart Campus AI
 * Provides live updates for complaint status changes
 */

const realtimeService = {
    ws: null,
    reconnectInterval: 5000,
    reconnectAttempts: 0,
    maxReconnectAttempts: 5,
    isConnected: false,
    listeners: {},

    /**
     * Initialize WebSocket connection
     */
    init(serverUrl = 'ws://localhost:8080') {
        this.serverUrl = serverUrl;
        this.connect();
    },

    /**
     * Connect to WebSocket server
     */
    connect() {
        try {
            this.ws = new WebSocket(this.serverUrl);

            this.ws.onopen = () => {
                console.log('WebSocket connected');
                this.isConnected = true;
                this.reconnectAttempts = 0;
                this.updateConnectionStatus(true);

                // Send authentication
                this.authenticate();
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.handleMessage(data);
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket error:', error);
                this.updateConnectionStatus(false);
            };

            this.ws.onclose = () => {
                console.log('WebSocket disconnected');
                this.isConnected = false;
                this.updateConnectionStatus(false);
                this.attemptReconnect();
            };

        } catch (error) {
            console.error('Failed to create WebSocket connection:', error);
            this.updateConnectionStatus(false);
            this.attemptReconnect();
        }
    },

    /**
     * Attempt to reconnect to WebSocket server
     */
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

            setTimeout(() => {
                this.connect();
            }, this.reconnectInterval);
        } else {
            console.error('Max reconnection attempts reached');
            showToast('Unable to connect to real-time updates. Please refresh the page.', 'error');
        }
    },

    /**
     * Send authentication to server
     */
    authenticate() {
        const user = auth.getCurrentUser();
        if (user) {
            this.send({
                type: 'auth',
                userId: user.id,
                role: user.role
            });
        }
    },

    /**
     * Send message to WebSocket server
     */
    send(data) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        } else {
            console.warn('WebSocket not connected. Message not sent:', data);
        }
    },

    /**
     * Handle incoming WebSocket messages
     */
    handleMessage(data) {
        console.log('Received message:', data);

        switch (data.type) {
            case 'complaint_created':
                this.trigger('complaintCreated', data.complaint);
                break;

            case 'complaint_updated':
                this.trigger('complaintUpdated', data.complaint);
                break;

            case 'status_changed':
                this.trigger('statusChanged', data);
                break;

            case 'notification':
                this.trigger('notification', data);
                showToast(data.message, data.level || 'info');
                break;

            default:
                console.log('Unknown message type:', data.type);
        }
    },

    /**
     * Register event listener
     */
    on(event, callback) {
        if (!this.listeners[event]) {
            this.listeners[event] = [];
        }
        this.listeners[event].push(callback);
    },

    /**
     * Remove event listener
     */
    off(event, callback) {
        if (this.listeners[event]) {
            this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
        }
    },

    /**
     * Trigger event listeners
     */
    trigger(event, data) {
        if (this.listeners[event]) {
            this.listeners[event].forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in event listener:', error);
                }
            });
        }
    },

    /**
     * Broadcast complaint status change
     */
    broadcastStatusChange(complaintId, oldStatus, newStatus) {
        this.send({
            type: 'status_change',
            complaintId,
            oldStatus,
            newStatus,
            timestamp: new Date().toISOString()
        });
    },

    /**
     * Broadcast new complaint
     */
    broadcastNewComplaint(complaint) {
        this.send({
            type: 'new_complaint',
            complaint,
            timestamp: new Date().toISOString()
        });
    },

    /**
     * Update connection status indicator in UI
     */
    updateConnectionStatus(connected) {
        const indicator = document.getElementById('connectionStatus');
        if (indicator) {
            if (connected) {
                indicator.className = 'connection-status connected';
                indicator.innerHTML = '<span class="status-dot"></span> Connected';
            } else {
                indicator.className = 'connection-status disconnected';
                indicator.innerHTML = '<span class="status-dot"></span> Disconnected';
            }
        }
    },

    /**
     * Disconnect from WebSocket server
     */
    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
};

// Auto-connect when page loads (only if not in demo mode)
// For demo purposes, we'll skip the actual WebSocket connection
// Uncomment the line below to enable real WebSocket connections
// if (document.readyState === 'loading') {
//   document.addEventListener('DOMContentLoaded', () => realtimeService.init());
// } else {
//   realtimeService.init();
// }
