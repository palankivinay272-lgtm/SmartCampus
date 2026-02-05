// ============================================
// COMPLAINT MANAGEMENT SYSTEM
// Handle CRUD operations for complaints
// ============================================

class ComplaintManager {
    constructor() {
        this.complaints = [];
        this.init();
    }

    init() {
        // Load complaints from localStorage
        const stored = localStorage.getItem('campusai_complaints');
        if (stored) {
            this.complaints = JSON.parse(stored);
        } else {
            // Generate mock data for demo
            this.generateMockData();
        }
    }

    generateMockData() {
        const mockComplaints = [
            {
                id: 'CMP001',
                userId: 'student1',
                userName: 'Rahul Kumar',
                description: 'The WiFi in hostel block A is not working since morning. Unable to attend online classes.',
                location: 'Hostel Block A',
                category: 'network',
                priority: 'urgent',
                department: 'IT Department',
                status: 'progress',
                createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'CMP002',
                userId: 'student2',
                userName: 'Priya Patel',
                description: 'Water leakage in girls hostel room 204. The ceiling is dripping water.',
                location: 'Girls Hostel - Room 204',
                category: 'plumbing',
                priority: 'urgent',
                department: 'Plumbing Department',
                status: 'resolved',
                createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
            },
            {
                id: 'CMP003',
                userId: 'student1',
                userName: 'Rahul Kumar',
                description: 'Two tube lights are not working in classroom C-301. Makes it difficult to see the board.',
                location: 'Academic Block C - Room 301',
                category: 'electrical',
                priority: 'normal',
                department: 'Electrical Maintenance',
                status: 'submitted',
                createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
            }
        ];

        this.complaints = mockComplaints;
        this.save();
    }

    save() {
        localStorage.setItem('campusai_complaints', JSON.stringify(this.complaints));
    }

    createComplaint(complaintData) {
        const complaint = {
            id: this.generateId(),
            userId: auth.getCurrentUser().id,
            userName: auth.getCurrentUser().name,
            description: complaintData.description,
            location: complaintData.location,
            category: complaintData.category,
            priority: complaintData.priority,
            department: complaintData.department,
            status: 'submitted',
            attachments: complaintData.attachments || [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.complaints.unshift(complaint); // Add to beginning
        this.save();
        return complaint;
    }

    generateId() {
        const count = this.complaints.length + 1;
        return 'CMP' + String(count).padStart(3, '0');
    }

    getComplaintById(id) {
        return this.complaints.find(c => c.id === id);
    }

    getComplaintsByUser(userId) {
        return this.complaints.filter(c => c.userId === userId);
    }

    getAllComplaints() {
        return this.complaints;
    }

    updateComplaintStatus(id, newStatus, resolutionNote = '') {
        const complaint = this.getComplaintById(id);
        if (complaint) {
            const oldStatus = complaint.status;
            complaint.status = newStatus;
            complaint.updatedAt = new Date().toISOString();

            // If marking as resolved, add resolution details
            if (newStatus === 'resolved' && oldStatus !== 'resolved') {
                complaint.resolvedAt = new Date().toISOString();
                complaint.resolvedBy = auth.getCurrentUser().name;
                if (resolutionNote) {
                    complaint.resolutionNote = resolutionNote;
                }
            }

            // If moving from resolved to another status, remove resolution details
            if (oldStatus === 'resolved' && newStatus !== 'resolved') {
                delete complaint.resolvedAt;
                delete complaint.resolvedBy;
                delete complaint.resolutionNote;
            }

            this.save();
            return true;
        }
        return false;
    }

    filterComplaints(filters) {
        let filtered = [...this.complaints];

        if (filters.status && filters.status !== 'all') {
            filtered = filtered.filter(c => c.status === filters.status);
        }

        if (filters.category && filters.category !== 'all') {
            filtered = filtered.filter(c => c.category === filters.category);
        }

        if (filters.priority && filters.priority !== 'all') {
            filtered = filtered.filter(c => c.priority === filters.priority);
        }

        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(c =>
                c.description.toLowerCase().includes(searchLower) ||
                c.id.toLowerCase().includes(searchLower) ||
                c.location.toLowerCase().includes(searchLower)
            );
        }

        return filtered;
    }

    getStatistics() {
        const total = this.complaints.length;
        const submitted = this.complaints.filter(c => c.status === 'submitted').length;
        const inProgress = this.complaints.filter(c => c.status === 'progress').length;
        const resolved = this.complaints.filter(c => c.status === 'resolved').length;

        // Category breakdown
        const byCategory = {
            electrical: this.complaints.filter(c => c.category === 'electrical').length,
            plumbing: this.complaints.filter(c => c.category === 'plumbing').length,
            network: this.complaints.filter(c => c.category === 'network').length,
            hostel: this.complaints.filter(c => c.category === 'hostel').length,
            academic: this.complaints.filter(c => c.category === 'academic').length
        };

        // Priority breakdown
        const byPriority = {
            urgent: this.complaints.filter(c => c.priority === 'urgent').length,
            normal: this.complaints.filter(c => c.priority === 'normal').length,
            low: this.complaints.filter(c => c.priority === 'low').length
        };

        // Calculate average resolution time (in days)
        const resolvedComplaints = this.complaints.filter(c => c.status === 'resolved');
        let avgResolutionTime = 0;
        if (resolvedComplaints.length > 0) {
            const totalTime = resolvedComplaints.reduce((sum, c) => {
                const created = new Date(c.createdAt);
                const updated = new Date(c.updatedAt);
                const days = (updated - created) / (1000 * 60 * 60 * 24);
                return sum + days;
            }, 0);
            avgResolutionTime = (totalTime / resolvedComplaints.length).toFixed(1);
        }

        // Location analysis
        const locationCounts = {};
        this.complaints.forEach(c => {
            locationCounts[c.location] = (locationCounts[c.location] || 0) + 1;
        });
        const topLocations = Object.entries(locationCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([location, count]) => ({ location, count }));

        return {
            total,
            submitted,
            inProgress,
            resolved,
            byCategory,
            byPriority,
            avgResolutionTime,
            topLocations
        };
    }

    // Get trend data for charts (last 7 days)
    getTrendData() {
        const days = 7;
        const trends = [];
        const now = new Date();

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const count = this.complaints.filter(c => {
                const created = new Date(c.createdAt);
                return created >= date && created < nextDate;
            }).length;

            trends.push({
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                count
            });
        }

        return trends;
    }
}

// Global complaint manager instance
const complaintManager = new ComplaintManager();
