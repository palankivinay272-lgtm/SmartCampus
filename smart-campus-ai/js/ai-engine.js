// ============================================
// AI ENGINE - SIMULATED NLP
// Rule-based complaint categorization and analysis
// ============================================

class AIEngine {
    constructor() {
        this.categories = {
            electrical: {
                keywords: ['light', 'fan', 'power', 'electricity', 'socket', 'switch', 'bulb', 'ac', 'voltage', 'wire', 'electrical'],
                department: 'Electrical Maintenance'
            },
            plumbing: {
                keywords: ['water', 'leak', 'tap', 'toilet', 'drain', 'pipe', 'flush', 'sink', 'bathroom', 'plumbing', 'overflow'],
                department: 'Plumbing Department'
            },
            network: {
                keywords: ['wifi', 'internet', 'network', 'connection', 'lan', 'router', 'bandwidth', 'slow', 'connectivity', 'ethernet'],
                department: 'IT Department'
            },
            hostel: {
                keywords: ['room', 'bed', 'hostel', 'mess', 'warden', 'mattress', 'furniture', 'door', 'window', 'cleaning'],
                department: 'Hostel Management'
            },
            academic: {
                keywords: ['exam', 'class', 'professor', 'registration', 'fee', 'library', 'lab', 'course', 'timetable', 'attendance'],
                department: 'Academic Affairs'
            }
        };

        this.urgentKeywords = ['urgent', 'emergency', 'immediately', 'broken', 'not working', 'dangerous', 'critical', 'severe'];
        this.lowKeywords = ['suggestion', 'request', 'could', 'maybe', 'minor', 'small'];
    }

    analyzeComplaint(text) {
        const lowerText = text.toLowerCase();

        // Detect category
        const category = this.detectCategory(lowerText);

        // Detect priority
        const priority = this.detectPriority(lowerText);

        // Get department
        const department = this.categories[category].department;

        // Generate confidence score
        const confidence = this.calculateConfidence(lowerText, category);

        return {
            category,
            priority,
            department,
            confidence,
            analysis: this.generateAnalysis(category, priority)
        };
    }

    detectCategory(text) {
        let maxScore = 0;
        let detectedCategory = 'academic'; // default

        for (const [category, data] of Object.entries(this.categories)) {
            let score = 0;
            for (const keyword of data.keywords) {
                if (text.includes(keyword)) {
                    score++;
                }
            }

            if (score > maxScore) {
                maxScore = score;
                detectedCategory = category;
            }
        }

        return detectedCategory;
    }

    detectPriority(text) {
        // Check for urgent keywords
        for (const keyword of this.urgentKeywords) {
            if (text.includes(keyword)) {
                return 'urgent';
            }
        }

        // Check for low priority keywords
        for (const keyword of this.lowKeywords) {
            if (text.includes(keyword)) {
                return 'low';
            }
        }

        return 'normal';
    }

    calculateConfidence(text, category) {
        const keywords = this.categories[category].keywords;
        let matchCount = 0;

        for (const keyword of keywords) {
            if (text.includes(keyword)) {
                matchCount++;
            }
        }

        // Calculate confidence as percentage
        const confidence = Math.min(95, 60 + (matchCount * 10));
        return confidence;
    }

    generateAnalysis(category, priority) {
        const categoryMessages = {
            electrical: 'Electrical issue detected. Will be routed to maintenance team.',
            plumbing: 'Plumbing-related problem identified. Water department will handle this.',
            network: 'Network connectivity issue found. IT team will investigate.',
            hostel: 'Hostel facility concern detected. Hostel management will address this.',
            academic: 'Academic/administrative matter identified. Relevant department will respond.'
        };

        const priorityNote = priority === 'urgent'
            ? ' This has been marked as URGENT and will be prioritized.'
            : priority === 'low'
                ? ' This is marked as low priority and will be addressed in due course.'
                : ' This will be processed with normal priority.';

        return categoryMessages[category] + priorityNote;
    }

    getCategoryColor(category) {
        const colors = {
            electrical: '#eab308',
            plumbing: '#3b82f6',
            network: '#8b5cf6',
            hostel: '#ec4899',
            academic: '#10b981'
        };
        return colors[category] || '#6b7280';
    }

    getPriorityColor(priority) {
        const colors = {
            urgent: '#ef4444',
            normal: '#f59e0b',
            low: '#6b7280'
        };
        return colors[priority] || '#6b7280';
    }

    // Generate smart suggestions based on complaint
    generateSuggestions(text) {
        const lowerText = text.toLowerCase();
        const suggestions = [];

        if (lowerText.includes('wifi') || lowerText.includes('internet')) {
            suggestions.push('Try restarting your router');
            suggestions.push('Check if others are facing the same issue');
        }

        if (lowerText.includes('water') || lowerText.includes('leak')) {
            suggestions.push('Turn off the main valve if severe');
            suggestions.push('Place a bucket to collect water');
        }

        if (lowerText.includes('light') || lowerText.includes('bulb')) {
            suggestions.push('Check if the switch is working');
            suggestions.push('Verify if it\'s a fuse issue');
        }

        return suggestions;
    }
}

// Global AI engine instance
const aiEngine = new AIEngine();
