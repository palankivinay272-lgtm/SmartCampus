/**
 * Notification Service for Smart Campus AI
 * Handles in-app notifications with bell icon and dropdown
 */

const notificationService = {
    notifications: [],
    unreadCount: 0,
    maxNotifications: 50,

    /**
     * Initialize notification service
     */
    init() {
        this.loadNotifications();
        this.updateBadge();
        this.setupEventListeners();
    },

    /**
     * Load notifications from localStorage
     */
    loadNotifications() {
        const saved = localStorage.getItem('campusai_notifications');
        if (saved) {
            this.notifications = JSON.parse(saved);
            this.calculateUnreadCount();
        }
    },

    /**
     * Save notifications to localStorage
     */
    saveNotifications() {
        // Keep only the most recent notifications
        if (this.notifications.length > this.maxNotifications) {
            this.notifications = this.notifications.slice(0, this.maxNotifications);
        }
        localStorage.setItem('campusai_notifications', JSON.stringify(this.notifications));
    },

    /**
     * Calculate unread count
     */
    calculateUnreadCount() {
        this.unreadCount = this.notifications.filter(n => !n.read).length;
    },

    /**
     * Create a new notification
     */
    create(type, title, message, data = {}) {
        const notification = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            type, // 'info', 'success', 'warning', 'error'
            title,
            message,
            data,
            read: false,
            createdAt: new Date().toISOString()
        };

        this.notifications.unshift(notification);
        this.unreadCount++;
        this.saveNotifications();
        this.updateBadge();
        this.renderDropdown();

        // Show toast notification
        this.showToastNotification(notification);

        return notification;
    },

    /**
     * Show toast notification
     */
    showToastNotification(notification) {
        if (typeof showToast === 'function') {
            showToast(notification.title, notification.type);
        }
    },

    /**
     * Mark notification as read
     */
    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification && !notification.read) {
            notification.read = true;
            this.unreadCount--;
            this.saveNotifications();
            this.updateBadge();
            this.renderDropdown();
        }
    },

    /**
     * Mark all notifications as read
     */
    markAllAsRead() {
        this.notifications.forEach(n => n.read = true);
        this.unreadCount = 0;
        this.saveNotifications();
        this.updateBadge();
        this.renderDropdown();
        showToast('All notifications marked as read', 'info');
    },

    /**
     * Delete a notification
     */
    delete(notificationId) {
        const index = this.notifications.findIndex(n => n.id === notificationId);
        if (index !== -1) {
            const notification = this.notifications[index];
            if (!notification.read) {
                this.unreadCount--;
            }
            this.notifications.splice(index, 1);
            this.saveNotifications();
            this.updateBadge();
            this.renderDropdown();
        }
    },

    /**
     * Clear all notifications
     */
    clearAll() {
        if (confirm('Are you sure you want to clear all notifications?')) {
            this.notifications = [];
            this.unreadCount = 0;
            this.saveNotifications();
            this.updateBadge();
            this.renderDropdown();
            showToast('All notifications cleared', 'info');
        }
    },

    /**
     * Update notification badge
     */
    updateBadge() {
        const badge = document.getElementById('notificationBadge');
        if (badge) {
            if (this.unreadCount > 0) {
                badge.textContent = this.unreadCount > 99 ? '99+' : this.unreadCount;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Toggle dropdown
        const bellIcon = document.getElementById('notificationBell');
        if (bellIcon) {
            bellIcon.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown();
            });
        }

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            const dropdown = document.getElementById('notificationDropdown');
            if (dropdown && !dropdown.contains(e.target)) {
                dropdown.classList.remove('show');
            }
        });
    },

    /**
     * Toggle notification dropdown
     */
    toggleDropdown() {
        const dropdown = document.getElementById('notificationDropdown');
        if (dropdown) {
            dropdown.classList.toggle('show');
            if (dropdown.classList.contains('show')) {
                this.renderDropdown();
            }
        }
    },

    /**
     * Render notification dropdown
     */
    renderDropdown() {
        const container = document.getElementById('notificationList');
        if (!container) return;

        if (this.notifications.length === 0) {
            container.innerHTML = `
        <div class="notification-empty">
          <div class="notification-empty-icon">🔔</div>
          <p>No notifications yet</p>
        </div>
      `;
            return;
        }

        const recentNotifications = this.notifications.slice(0, 10);

        container.innerHTML = recentNotifications.map(notification => `
      <div class="notification-item ${notification.read ? 'read' : 'unread'}" 
           onclick="notificationService.handleNotificationClick('${notification.id}')">
        <div class="notification-icon ${notification.type}">
          ${this.getNotificationIcon(notification.type)}
        </div>
        <div class="notification-content">
          <div class="notification-title">${notification.title}</div>
          <div class="notification-message">${notification.message}</div>
          <div class="notification-time">${this.getTimeAgo(notification.createdAt)}</div>
        </div>
        <button class="notification-delete" onclick="event.stopPropagation(); notificationService.delete('${notification.id}')" title="Delete">
          ×
        </button>
      </div>
    `).join('');
    },

    /**
     * Handle notification click
     */
    handleNotificationClick(notificationId) {
        this.markAsRead(notificationId);

        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification && notification.data.complaintId) {
            // Navigate to complaint details
            window.location.href = `track-complaints.html?id=${notification.data.complaintId}`;
        }
    },

    /**
     * Get notification icon based on type
     */
    getNotificationIcon(type) {
        const icons = {
            info: 'ℹ️',
            success: '✅',
            warning: '⚠️',
            error: '❌'
        };
        return icons[type] || icons.info;
    },

    /**
     * Get time ago string
     */
    getTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const seconds = Math.floor((now - date) / 1000);

        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
        if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;

        return date.toLocaleDateString();
    },

    // Notification trigger methods

    /**
     * Notify when complaint is submitted
     */
    notifyComplaintSubmitted(complaint) {
        this.create(
            'success',
            'Complaint Submitted',
            `Your complaint ${complaint.id} has been submitted successfully.`,
            { complaintId: complaint.id }
        );
    },

    /**
     * Notify when complaint status changes
     */
    notifyStatusChange(complaint, oldStatus, newStatus) {
        const statusMessages = {
            submitted: 'submitted',
            progress: 'in progress',
            resolved: 'resolved'
        };

        this.create(
            newStatus === 'resolved' ? 'success' : 'info',
            'Status Updated',
            `Complaint ${complaint.id} is now ${statusMessages[newStatus]}.`,
            { complaintId: complaint.id }
        );
    },

    /**
     * Notify when complaint is resolved
     */
    notifyComplaintResolved(complaint) {
        this.create(
            'success',
            'Complaint Resolved',
            `Your complaint ${complaint.id} has been resolved!`,
            { complaintId: complaint.id }
        );
    },

    /**
     * Notify admin of new complaint
     */
    notifyAdminNewComplaint(complaint) {
        this.create(
            'info',
            'New Complaint',
            `New ${complaint.priority} priority complaint received: ${complaint.id}`,
            { complaintId: complaint.id }
        );
    },

    /**
     * Get all notifications
     */
    getAll() {
        return this.notifications;
    },

    /**
     * Get unread notifications
     */
    getUnread() {
        return this.notifications.filter(n => !n.read);
    }
};

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => notificationService.init());
} else {
    notificationService.init();
}
