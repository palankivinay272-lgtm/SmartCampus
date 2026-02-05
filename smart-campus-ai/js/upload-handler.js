/**
 * File Upload Handler for Smart Campus AI
 * Handles file uploads, previews, validation, and storage
 */

const uploadHandler = {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    maxFiles: 3,
    allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'],
    files: [],

    /**
     * Initialize upload handler for a form
     */
    init(dropZoneId, fileInputId, previewContainerId) {
        this.dropZone = document.getElementById(dropZoneId);
        this.fileInput = document.getElementById(fileInputId);
        this.previewContainer = document.getElementById(previewContainerId);
        this.files = [];

        if (!this.dropZone || !this.fileInput || !this.previewContainer) {
            console.error('Upload handler: Required elements not found');
            return;
        }

        this.setupEventListeners();
    },

    /**
     * Setup drag-and-drop and file input event listeners
     */
    setupEventListeners() {
        // Prevent default drag behaviors
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, this.preventDefaults, false);
            document.body.addEventListener(eventName, this.preventDefaults, false);
        });

        // Highlight drop zone when item is dragged over it
        ['dragenter', 'dragover'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, () => {
                this.dropZone.classList.add('drag-over');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            this.dropZone.addEventListener(eventName, () => {
                this.dropZone.classList.remove('drag-over');
            }, false);
        });

        // Handle dropped files
        this.dropZone.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            this.handleFiles(files);
        }, false);

        // Handle file input change
        this.fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });

        // Click on drop zone to open file picker
        this.dropZone.addEventListener('click', () => {
            this.fileInput.click();
        });
    },

    /**
     * Prevent default drag behaviors
     */
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    },

    /**
     * Handle selected files
     */
    handleFiles(fileList) {
        const filesArray = Array.from(fileList);

        // Check if adding these files would exceed the limit
        if (this.files.length + filesArray.length > this.maxFiles) {
            showToast(`Maximum ${this.maxFiles} files allowed`, 'error');
            return;
        }

        // Validate and process each file
        filesArray.forEach(file => {
            if (this.validateFile(file)) {
                this.processFile(file);
            }
        });
    },

    /**
     * Validate file type and size
     */
    validateFile(file) {
        // Check file type
        if (!this.allowedTypes.includes(file.type)) {
            showToast(`File type not allowed: ${file.name}`, 'error');
            return false;
        }

        // Check file size
        if (file.size > this.maxFileSize) {
            showToast(`File too large: ${file.name} (max 5MB)`, 'error');
            return false;
        }

        return true;
    },

    /**
     * Process and preview file
     */
    processFile(file) {
        const reader = new FileReader();

        reader.onload = (e) => {
            const fileData = {
                name: file.name,
                type: file.type,
                size: file.size,
                data: e.target.result, // base64 data
                timestamp: Date.now()
            };

            this.files.push(fileData);
            this.renderPreview(fileData);
        };

        reader.onerror = () => {
            showToast(`Error reading file: ${file.name}`, 'error');
        };

        reader.readAsDataURL(file);
    },

    /**
     * Render file preview
     */
    renderPreview(fileData) {
        const previewItem = document.createElement('div');
        previewItem.className = 'file-preview-item';
        previewItem.dataset.timestamp = fileData.timestamp;

        const isImage = fileData.type.startsWith('image/');

        previewItem.innerHTML = `
      <div class="file-preview-content">
        ${isImage
                ? `<img src="${fileData.data}" alt="${fileData.name}" class="file-preview-image">`
                : `<div class="file-preview-icon">📄</div>`
            }
        <div class="file-preview-info">
          <div class="file-preview-name">${this.truncateFileName(fileData.name, 20)}</div>
          <div class="file-preview-size">${this.formatFileSize(fileData.size)}</div>
        </div>
      </div>
      <button type="button" class="file-preview-remove" onclick="uploadHandler.removeFile(${fileData.timestamp})">
        ✕
      </button>
    `;

        this.previewContainer.appendChild(previewItem);
        this.updateDropZoneState();
    },

    /**
     * Remove file from upload list
     */
    removeFile(timestamp) {
        // Remove from files array
        this.files = this.files.filter(f => f.timestamp !== timestamp);

        // Remove preview element
        const previewItem = this.previewContainer.querySelector(`[data-timestamp="${timestamp}"]`);
        if (previewItem) {
            previewItem.remove();
        }

        this.updateDropZoneState();

        // Hide AI analysis button if no images
        const hasImages = this.files.some(f => f.type.startsWith('image/'));
        const aiSection = document.getElementById('aiAnalysisSection');
        if (aiSection && !hasImages) {
            aiSection.style.display = 'none';
        }

        showToast('File removed', 'info');
    },

    /**
     * Update drop zone visibility based on file count
     */
    updateDropZoneState() {
        if (this.files.length >= this.maxFiles) {
            this.dropZone.style.display = 'none';
        } else {
            this.dropZone.style.display = 'flex';
        }
    },

    /**
     * Get all uploaded files
     */
    getFiles() {
        return this.files;
    },

    /**
     * Clear all files
     */
    clearFiles() {
        this.files = [];
        this.previewContainer.innerHTML = '';
        this.fileInput.value = '';
        this.updateDropZoneState();
    },

    /**
     * Truncate long file names
     */
    truncateFileName(name, maxLength) {
        if (name.length <= maxLength) return name;
        const extension = name.split('.').pop();
        const nameWithoutExt = name.substring(0, name.lastIndexOf('.'));
        const truncated = nameWithoutExt.substring(0, maxLength - extension.length - 4);
        return `${truncated}...${extension}`;
    },

    /**
     * Format file size for display
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
};
