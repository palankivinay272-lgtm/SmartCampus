/**
 * Email Notification Service for Smart Campus AI
 * Uses EmailJS for client-side email sending
 * 
 * Setup Instructions:
 * 1. Sign up at https://www.emailjs.com/
 * 2. Create an email service (Gmail, Outlook, etc.)
 * 3. Create email templates
 * 4. Replace the config values below with your EmailJS credentials
 */

const emailService = {
    // EmailJS Configuration
    // Replace these with your actual EmailJS credentials
    config: {
        serviceId: 'YOUR_SERVICE_ID',
        publicKey: 'YOUR_PUBLIC_KEY',
        templates: {
            complaintSubmitted: 'template_complaint_submitted',
            statusUpdate: 'template_status_update',
            complaintResolved: 'template_complaint_resolved'
        }
    },

    // Initialize EmailJS
    init() {
        if (typeof emailjs !== 'undefined') {
            emailjs.init(this.config.publicKey);
            console.log('EmailJS initialized');
        } else {
            console.warn('EmailJS library not loaded. Email notifications will not work.');
        }
    },

    /**
     * Send complaint submission confirmation email
     */
    async sendComplaintSubmitted(complaint, userEmail) {
        if (!this.isConfigured()) {
            console.log('Email service not configured. Skipping email notification.');
            return false;
        }

        const templateParams = {
            to_email: userEmail,
            to_name: complaint.userName,
            complaint_id: complaint.id,
            complaint_description: complaint.description,
            complaint_location: complaint.location,
            complaint_category: this.formatCategory(complaint.category),
            complaint_priority: this.formatPriority(complaint.priority),
            department: complaint.department,
            submission_date: this.formatDate(complaint.createdAt)
        };

        try {
            const response = await emailjs.send(
                this.config.serviceId,
                this.config.templates.complaintSubmitted,
                templateParams
            );
            console.log('Complaint submission email sent:', response);
            return true;
        } catch (error) {
            console.error('Failed to send complaint submission email:', error);
            return false;
        }
    },

    /**
     * Send status update notification email
     */
    async sendStatusUpdate(complaint, userEmail, oldStatus, newStatus) {
        if (!this.isConfigured()) {
            console.log('Email service not configured. Skipping email notification.');
            return false;
        }

        const templateParams = {
            to_email: userEmail,
            to_name: complaint.userName,
            complaint_id: complaint.id,
            complaint_description: complaint.description,
            old_status: this.formatStatus(oldStatus),
            new_status: this.formatStatus(newStatus),
            update_date: this.formatDate(new Date().toISOString()),
            department: complaint.department
        };

        try {
            const response = await emailjs.send(
                this.config.serviceId,
                this.config.templates.statusUpdate,
                templateParams
            );
            console.log('Status update email sent:', response);
            return true;
        } catch (error) {
            console.error('Failed to send status update email:', error);
            return false;
        }
    },

    /**
     * Send complaint resolution notification email
     */
    async sendComplaintResolved(complaint, userEmail) {
        if (!this.isConfigured()) {
            console.log('Email service not configured. Skipping email notification.');
            return false;
        }

        const templateParams = {
            to_email: userEmail,
            to_name: complaint.userName,
            complaint_id: complaint.id,
            complaint_description: complaint.description,
            resolution_note: complaint.resolutionNote || 'Issue has been resolved.',
            resolved_by: complaint.resolvedBy || 'Admin',
            resolved_date: this.formatDate(complaint.resolvedAt),
            resolution_time: this.calculateResolutionTime(complaint.createdAt, complaint.resolvedAt)
        };

        try {
            const response = await emailjs.send(
                this.config.serviceId,
                this.config.templates.complaintResolved,
                templateParams
            );
            console.log('Resolution email sent:', response);
            return true;
        } catch (error) {
            console.error('Failed to send resolution email:', error);
            return false;
        }
    },

    /**
     * Check if email service is properly configured
     */
    isConfigured() {
        return this.config.serviceId !== 'YOUR_SERVICE_ID' &&
            this.config.publicKey !== 'YOUR_PUBLIC_KEY' &&
            typeof emailjs !== 'undefined';
    },

    /**
     * Format category for display
     */
    formatCategory(category) {
        const categories = {
            electrical: 'Electrical',
            plumbing: 'Plumbing',
            network: 'Network/IT',
            hostel: 'Hostel',
            academic: 'Academic'
        };
        return categories[category] || category;
    },

    /**
     * Format priority for display
     */
    formatPriority(priority) {
        return priority.charAt(0).toUpperCase() + priority.slice(1);
    },

    /**
     * Format status for display
     */
    formatStatus(status) {
        const statuses = {
            submitted: 'Submitted',
            progress: 'In Progress',
            resolved: 'Resolved'
        };
        return statuses[status] || status;
    },

    /**
     * Format date for email display
     */
    formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Calculate resolution time in human-readable format
     */
    calculateResolutionTime(createdAt, resolvedAt) {
        const created = new Date(createdAt);
        const resolved = new Date(resolvedAt);
        const diffMs = resolved - created;
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffHours / 24);

        if (diffDays > 0) {
            return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
        } else if (diffHours > 0) {
            return `${diffHours} hour${diffHours > 1 ? 's' : ''}`;
        } else {
            const diffMinutes = Math.floor(diffMs / (1000 * 60));
            return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''}`;
        }
    },

    /**
     * Get user email from auth system
     * In a real system, this would come from the user profile
     */
    getUserEmail(userId) {
        // For demo purposes, generate a mock email
        // In production, this should fetch from user profile
        const user = auth.getUserById(userId);
        if (user && user.email) {
            return user.email;
        }
        // Mock email for demo
        return `${userId}@campus.edu`;
    }
};

// Initialize email service when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => emailService.init());
} else {
    emailService.init();
}
