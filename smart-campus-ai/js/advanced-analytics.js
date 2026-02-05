/**
 * Advanced Analytics Module for Smart Campus AI
 * Provides department performance metrics, export functionality, and enhanced analytics
 */

const advancedAnalytics = {
    /**
     * Get department performance metrics
     */
    getDepartmentPerformance() {
        const complaints = complaintManager.getAllComplaints();
        const departments = {};

        complaints.forEach(complaint => {
            const dept = complaint.department;
            if (!departments[dept]) {
                departments[dept] = {
                    name: dept,
                    total: 0,
                    resolved: 0,
                    inProgress: 0,
                    submitted: 0,
                    avgResolutionTime: 0,
                    resolutionTimes: []
                };
            }

            departments[dept].total++;
            departments[dept][complaint.status]++;

            // Calculate resolution time for resolved complaints
            if (complaint.status === 'resolved' && complaint.resolvedAt) {
                const created = new Date(complaint.createdAt);
                const resolved = new Date(complaint.resolvedAt);
                const hours = (resolved - created) / (1000 * 60 * 60);
                departments[dept].resolutionTimes.push(hours);
            }
        });

        // Calculate average resolution times
        Object.values(departments).forEach(dept => {
            if (dept.resolutionTimes.length > 0) {
                const sum = dept.resolutionTimes.reduce((a, b) => a + b, 0);
                dept.avgResolutionTime = (sum / dept.resolutionTimes.length / 24).toFixed(1); // Convert to days
            }
            dept.resolutionRate = dept.total > 0 ? ((dept.resolved / dept.total) * 100).toFixed(1) : 0;
        });

        return Object.values(departments);
    },

    /**
     * Get time-based analytics (daily, weekly, monthly)
     */
    getTimeBasedAnalytics(period = 'week') {
        const complaints = complaintManager.getAllComplaints();
        const now = new Date();
        let days = 7;

        if (period === 'month') days = 30;
        if (period === 'year') days = 365;

        const analytics = [];

        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDate = new Date(date);
            nextDate.setDate(nextDate.getDate() + 1);

            const dayComplaints = complaints.filter(c => {
                const created = new Date(c.createdAt);
                return created >= date && created < nextDate;
            });

            analytics.push({
                date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                total: dayComplaints.length,
                submitted: dayComplaints.filter(c => c.status === 'submitted').length,
                inProgress: dayComplaints.filter(c => c.status === 'progress').length,
                resolved: dayComplaints.filter(c => c.status === 'resolved').length
            });
        }

        return analytics;
    },

    /**
     * Get category-wise resolution rate
     */
    getCategoryResolutionRates() {
        const complaints = complaintManager.getAllComplaints();
        const categories = {};

        complaints.forEach(complaint => {
            const cat = complaint.category;
            if (!categories[cat]) {
                categories[cat] = { total: 0, resolved: 0 };
            }
            categories[cat].total++;
            if (complaint.status === 'resolved') {
                categories[cat].resolved++;
            }
        });

        return Object.entries(categories).map(([category, data]) => ({
            category,
            total: data.total,
            resolved: data.resolved,
            rate: ((data.resolved / data.total) * 100).toFixed(1)
        }));
    },

    /**
     * Export data to CSV format
     */
    exportToCSV(data, filename = 'smart-campus-analytics.csv') {
        if (!data || data.length === 0) {
            showToast('No data to export', 'error');
            return;
        }

        // Get headers from first object
        const headers = Object.keys(data[0]);

        // Create CSV content
        let csvContent = headers.join(',') + '\n';

        data.forEach(row => {
            const values = headers.map(header => {
                const value = row[header];
                // Escape commas and quotes
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            });
            csvContent += values.join(',') + '\n';
        });

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast('Data exported successfully!', 'success');
    },

    /**
     * Export data to JSON format
     */
    exportToJSON(data, filename = 'smart-campus-analytics.json') {
        if (!data) {
            showToast('No data to export', 'error');
            return;
        }

        const jsonContent = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonContent], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast('Data exported successfully!', 'success');
    },

    /**
     * Create department performance chart
     */
    createDepartmentChart(canvasId) {
        const deptData = this.getDepartmentPerformance();
        const ctx = document.getElementById(canvasId);

        if (!ctx) return;

        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: deptData.map(d => d.name.split(' ')[0]), // Shorten names
                datasets: [
                    {
                        label: 'Resolved',
                        data: deptData.map(d => d.resolved),
                        backgroundColor: 'rgba(34, 197, 94, 0.7)',
                        borderColor: 'rgba(34, 197, 94, 1)',
                        borderWidth: 2
                    },
                    {
                        label: 'In Progress',
                        data: deptData.map(d => d.inProgress),
                        backgroundColor: 'rgba(59, 130, 246, 0.7)',
                        borderColor: 'rgba(59, 130, 246, 1)',
                        borderWidth: 2
                    },
                    {
                        label: 'Submitted',
                        data: deptData.map(d => d.submitted),
                        backgroundColor: 'rgba(251, 146, 60, 0.7)',
                        borderColor: 'rgba(251, 146, 60, 1)',
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Department Performance Comparison'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    },

    /**
     * Create resolution time comparison chart
     */
    createResolutionTimeChart(canvasId) {
        const deptData = this.getDepartmentPerformance();
        const ctx = document.getElementById(canvasId);

        if (!ctx) return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: deptData.map(d => d.name.split(' ')[0]),
                datasets: [{
                    label: 'Avg Resolution Time (days)',
                    data: deptData.map(d => parseFloat(d.avgResolutionTime)),
                    borderColor: 'rgba(99, 102, 241, 1)',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    title: {
                        display: true,
                        text: 'Average Resolution Time by Department'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function (value) {
                                return value + ' days';
                            }
                        }
                    }
                }
            }
        });
    },

    /**
     * Create multi-period trend comparison chart
     */
    createTrendComparisonChart(canvasId) {
        const weekData = this.getTimeBasedAnalytics('week');
        const ctx = document.getElementById(canvasId);

        if (!ctx) return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: weekData.map(d => d.date),
                datasets: [
                    {
                        label: 'Total',
                        data: weekData.map(d => d.total),
                        borderColor: 'rgba(99, 102, 241, 1)',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderWidth: 2,
                        tension: 0.4
                    },
                    {
                        label: 'Resolved',
                        data: weekData.map(d => d.resolved),
                        borderColor: 'rgba(34, 197, 94, 1)',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        borderWidth: 2,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: 'Weekly Trend Analysis'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                }
            }
        });
    }
};
