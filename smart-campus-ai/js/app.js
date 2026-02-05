// ============================================
// CORE APPLICATION UTILITIES
// Common functions and helpers
// ============================================

// Toast notification system
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
    <div style="font-weight: 600;">${message}</div>
  `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Format date helper
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
        return 'Today';
    } else if (diffDays === 1) {
        return 'Yesterday';
    } else if (diffDays < 7) {
        return `${diffDays} days ago`;
    } else {
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }
}

// Format relative time
function formatRelativeTime(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffMinutes < 60) {
        return `${diffMinutes} min ago`;
    } else if (diffHours < 24) {
        return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else {
        return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    }
}

// Capitalize first letter
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Get status display name
function getStatusDisplay(status) {
    const statusMap = {
        'submitted': 'Submitted',
        'progress': 'In Progress',
        'resolved': 'Resolved'
    };
    return statusMap[status] || status;
}

// Get category display name
function getCategoryDisplay(category) {
    const categoryMap = {
        'electrical': 'Electrical',
        'plumbing': 'Plumbing',
        'network': 'Network',
        'hostel': 'Hostel',
        'academic': 'Academic/Admin'
    };
    return categoryMap[category] || category;
}

// Create badge HTML
function createBadge(text, type) {
    return `<span class="badge badge-${type}">${text}</span>`;
}

// Truncate text
function truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

// Initialize page
function initializePage() {
    // Update navbar with user info if logged in
    updateNavbar();
}

// Update navbar
function updateNavbar() {
    const user = auth.getCurrentUser();
    if (user) {
        const navMenu = document.querySelector('.navbar-menu');
        if (navMenu) {
            // Add user info
            const userInfo = document.createElement('li');
            userInfo.innerHTML = `
        <span style="color: var(--gray-600); font-size: 0.875rem;">
          ${user.name} (${capitalize(user.role)})
        </span>
      `;
            navMenu.appendChild(userInfo);

            // Add logout button
            const logoutBtn = document.createElement('li');
            logoutBtn.innerHTML = `
        <a href="#" onclick="auth.logout(); return false;" class="btn btn-sm btn-outline">
          Logout
        </a>
      `;
            navMenu.appendChild(logoutBtn);
        }
    }
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Loading spinner
function showLoading(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = `
      <div style="text-align: center; padding: 3rem;">
        <div style="display: inline-block; width: 40px; height: 40px; border: 4px solid var(--gray-200); border-top-color: var(--primary-blue); border-radius: 50%; animation: spin 1s linear infinite;"></div>
        <p style="margin-top: 1rem; color: var(--gray-500);">Loading...</p>
      </div>
    `;
    }
}

// Add spin animation
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(style);

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', initializePage);
