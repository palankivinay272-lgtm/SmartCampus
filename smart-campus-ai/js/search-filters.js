/**
 * Enhanced Search and Filter System for Smart Campus AI
 * Provides advanced search, saved presets, and quick filters
 */

const searchFilters = {
    savedPresets: [],
    currentFilters: {},

    /**
     * Initialize the search and filter system
     */
    init() {
        this.loadSavedPresets();
        this.setupEventListeners();
    },

    /**
     * Load saved filter presets from localStorage
     */
    loadSavedPresets() {
        const saved = localStorage.getItem('campusai_filter_presets');
        if (saved) {
            this.savedPresets = JSON.parse(saved);
        }
    },

    /**
     * Save filter presets to localStorage
     */
    savePresets() {
        localStorage.setItem('campusai_filter_presets', JSON.stringify(this.savedPresets));
    },

    /**
     * Setup event listeners for search and filters
     */
    setupEventListeners() {
        // Search input with debouncing
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', debounce((e) => {
                this.handleSearch(e.target.value);
            }, 300));
        }

        // Quick filter buttons
        const quickFilters = document.querySelectorAll('.quick-filter-btn');
        quickFilters.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.applyQuickFilter(e.target.dataset.filter);
            });
        });

        // Sort dropdown
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.applySorting(e.target.value);
            });
        }
    },

    /**
     * Handle search input
     */
    handleSearch(query) {
        this.currentFilters.search = query.toLowerCase().trim();
        this.applyFilters();
    },

    /**
     * Apply quick filter (All, Urgent, Pending, Resolved)
     */
    applyQuickFilter(filterType) {
        // Remove active class from all buttons
        document.querySelectorAll('.quick-filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Add active class to clicked button
        event.target.classList.add('active');

        switch (filterType) {
            case 'all':
                this.currentFilters = { search: this.currentFilters.search || '' };
                break;
            case 'urgent':
                this.currentFilters.priority = 'urgent';
                delete this.currentFilters.status;
                break;
            case 'pending':
                this.currentFilters.status = 'submitted';
                delete this.currentFilters.priority;
                break;
            case 'resolved':
                this.currentFilters.status = 'resolved';
                delete this.currentFilters.priority;
                break;
        }

        this.applyFilters();
    },

    /**
     * Apply advanced filters
     */
    applyAdvancedFilters() {
        const statusFilter = document.getElementById('statusFilter')?.value;
        const categoryFilter = document.getElementById('categoryFilter')?.value;
        const priorityFilter = document.getElementById('priorityFilter')?.value;

        if (statusFilter && statusFilter !== 'all') {
            this.currentFilters.status = statusFilter;
        } else {
            delete this.currentFilters.status;
        }

        if (categoryFilter && categoryFilter !== 'all') {
            this.currentFilters.category = categoryFilter;
        } else {
            delete this.currentFilters.category;
        }

        if (priorityFilter && priorityFilter !== 'all') {
            this.currentFilters.priority = priorityFilter;
        } else {
            delete this.currentFilters.priority;
        }

        this.applyFilters();
    },

    /**
     * Apply all current filters
     */
    applyFilters() {
        const complaints = complaintManager.filterComplaints(this.currentFilters);

        // Trigger custom event for UI update
        const event = new CustomEvent('complaintsFiltered', {
            detail: { complaints, filters: this.currentFilters }
        });
        document.dispatchEvent(event);

        return complaints;
    },

    /**
     * Apply sorting
     */
    applySorting(sortType) {
        let complaints = this.applyFilters();

        switch (sortType) {
            case 'date-desc':
                complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
            case 'date-asc':
                complaints.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                break;
            case 'priority':
                const priorityOrder = { urgent: 0, normal: 1, low: 2 };
                complaints.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
                break;
            case 'status':
                const statusOrder = { submitted: 0, progress: 1, resolved: 2 };
                complaints.sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);
                break;
        }

        // Trigger custom event for UI update
        const event = new CustomEvent('complaintsSorted', {
            detail: { complaints, sortType }
        });
        document.dispatchEvent(event);

        return complaints;
    },

    /**
     * Save current filters as preset
     */
    saveCurrentAsPreset(presetName) {
        if (!presetName || presetName.trim() === '') {
            showToast('Please enter a preset name', 'error');
            return;
        }

        const preset = {
            id: Date.now().toString(),
            name: presetName.trim(),
            filters: { ...this.currentFilters },
            createdAt: new Date().toISOString()
        };

        this.savedPresets.push(preset);
        this.savePresets();
        this.renderSavedPresets();
        showToast(`Filter preset "${presetName}" saved!`, 'success');
    },

    /**
     * Load a saved preset
     */
    loadPreset(presetId) {
        const preset = this.savedPresets.find(p => p.id === presetId);
        if (preset) {
            this.currentFilters = { ...preset.filters };
            this.applyFilters();
            this.updateFilterUI();
            showToast(`Loaded preset: ${preset.name}`, 'info');
        }
    },

    /**
     * Delete a saved preset
     */
    deletePreset(presetId) {
        this.savedPresets = this.savedPresets.filter(p => p.id !== presetId);
        this.savePresets();
        this.renderSavedPresets();
        showToast('Preset deleted', 'info');
    },

    /**
     * Render saved presets
     */
    renderSavedPresets() {
        const container = document.getElementById('savedPresetsContainer');
        if (!container) return;

        if (this.savedPresets.length === 0) {
            container.innerHTML = '<p class="text-muted">No saved presets</p>';
            return;
        }

        container.innerHTML = this.savedPresets.map(preset => `
      <div class="preset-chip">
        <span class="preset-name" onclick="searchFilters.loadPreset('${preset.id}')">${preset.name}</span>
        <button class="preset-delete" onclick="searchFilters.deletePreset('${preset.id}')" title="Delete preset">×</button>
      </div>
    `).join('');
    },

    /**
     * Update filter UI to reflect current filters
     */
    updateFilterUI() {
        // Update dropdowns
        if (this.currentFilters.status) {
            const statusFilter = document.getElementById('statusFilter');
            if (statusFilter) statusFilter.value = this.currentFilters.status;
        }

        if (this.currentFilters.category) {
            const categoryFilter = document.getElementById('categoryFilter');
            if (categoryFilter) categoryFilter.value = this.currentFilters.category;
        }

        if (this.currentFilters.priority) {
            const priorityFilter = document.getElementById('priorityFilter');
            if (priorityFilter) priorityFilter.value = this.currentFilters.priority;
        }

        // Update search input
        if (this.currentFilters.search) {
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.value = this.currentFilters.search;
        }
    },

    /**
     * Clear all filters
     */
    clearFilters() {
        this.currentFilters = {};

        // Reset UI
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';

        const statusFilter = document.getElementById('statusFilter');
        if (statusFilter) statusFilter.value = 'all';

        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) categoryFilter.value = 'all';

        const priorityFilter = document.getElementById('priorityFilter');
        if (priorityFilter) priorityFilter.value = 'all';

        // Remove active class from quick filters
        document.querySelectorAll('.quick-filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Set "All" as active
        const allBtn = document.querySelector('[data-filter="all"]');
        if (allBtn) allBtn.classList.add('active');

        this.applyFilters();
        showToast('Filters cleared', 'info');
    },

    /**
     * Get filter summary text
     */
    getFilterSummary() {
        const parts = [];

        if (this.currentFilters.search) {
            parts.push(`Search: "${this.currentFilters.search}"`);
        }
        if (this.currentFilters.status) {
            parts.push(`Status: ${getStatusDisplay(this.currentFilters.status)}`);
        }
        if (this.currentFilters.category) {
            parts.push(`Category: ${getCategoryDisplay(this.currentFilters.category)}`);
        }
        if (this.currentFilters.priority) {
            parts.push(`Priority: ${capitalize(this.currentFilters.priority)}`);
        }

        return parts.length > 0 ? parts.join(' • ') : 'No filters applied';
    }
};

// Initialize on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => searchFilters.init());
} else {
    searchFilters.init();
}
