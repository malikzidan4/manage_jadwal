// Main Application File
class JadwalKuliahApp {
    constructor() {
        // Inisialisasi semua manager DI SINI
        this.scheduleManager = new ScheduleManager();
        this.uiManager = new UIManager(this.scheduleManager);
        this.pdfExportManager = new PDFExportManager(this.scheduleManager, this.uiManager);
        
        this.init();
    }

    async init() {
        console.log('Jadwal Kuliah App Initializing...');
        
        try {
            // Wait for schedule manager to initialize
            await this.scheduleManager.init();
            
            // Setup PDF export button
            this.setupPDFExport();
            
            // Add additional event listeners
            this.setupAdditionalListeners();
            
            // Initialize UI manager
            await this.uiManager.init();
            
            console.log('Jadwal Kuliah App Initialized Successfully');
            
            // Show welcome message
            this.checkFirstLoad();
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showError('Gagal memuat aplikasi. Silakan refresh halaman.');
        }
    }

    setupPDFExport() {
        const exportBtn = document.getElementById('exportPdfBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', async () => {
                await this.pdfExportManager.generatePDF();
            });
        }
    }

    setupAdditionalListeners() {
        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl+N untuk tambah kelas baru
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.uiManager.openAddModal();
            }
            
            // Escape untuk close modal
            if (e.key === 'Escape') {
                this.uiManager.closeAllModals();
            }
            
            // Ctrl+S untuk save (saat di modal)
            if (e.ctrlKey && e.key === 's' && 
                document.getElementById('classModal').classList.contains('active')) {
                e.preventDefault();
                document.getElementById('saveClassBtn').click();
            }
        });
        
        // Add confirmation before leaving page if there are unsaved changes
        window.addEventListener('beforeunload', (e) => {
            // You can add logic here to check for unsaved changes
            // For now, we'll just allow navigation
        });
    }

    checkFirstLoad() {
        const firstLoad = localStorage.getItem('jadwalKuliahFirstLoad');
        if (!firstLoad) {
            // Show welcome message
            setTimeout(() => {
                this.uiManager.showNotification(
                    'Selamat datang di Jadwal Kuliah! Mulai dengan menambahkan kelas pertama Anda.',
                    'info'
                );
                localStorage.setItem('jadwalKuliahFirstLoad', 'true');
            }, 1000);
        }
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: #ef4444;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 10000;
            text-align: center;
            max-width: 80%;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            if (errorDiv.parentNode) {
                document.body.removeChild(errorDiv);
            }
        }, 5000);
    }

    // Debug method to check database status
    async debugDatabase() {
        try {
            const classes = await this.scheduleManager.getAllClasses();
            const stats = await this.scheduleManager.getStats();
            
            console.log('=== DEBUG INFO ===');
            console.log('Total Classes:', classes.length);
            console.log('Classes:', classes);
            console.log('Stats:', stats);
            console.log('UI Manager:', this.uiManager);
            console.log('Schedule Manager:', this.scheduleManager);
            console.log('==================');
            
            return {
                classes,
                stats,
                uiManager: !!this.uiManager,
                scheduleManager: !!this.scheduleManager
            };
        } catch (error) {
            console.error('Debug error:', error);
            throw error;
        }
    }

    // Estimate storage usage
    async estimateStorage() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            try {
                const estimate = await navigator.storage.estimate();
                return {
                    usage: estimate.usage,
                    quota: estimate.quota,
                    percentage: (estimate.usage / estimate.quota * 100).toFixed(2) + '%'
                };
            } catch (error) {
                console.error('Error estimating storage:', error);
                return null;
            }
        }
        return null;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
    try {
        console.log('🎓 Starting Jadwal Kuliah App...');
        
        // Create and initialize the app
        window.jadwalKuliahApp = new JadwalKuliahApp();
        
        // Add debug method to window for testing
        window.debugApp = () => {
            if (window.jadwalKuliahApp) {
                return window.jadwalKuliahApp.debugDatabase();
            } else {
                console.error('App not initialized yet');
                return null;
            }
        };
        
        // Add test method
        window.testAddClass = async () => {
            if (window.jadwalKuliahApp && window.jadwalKuliahApp.scheduleManager) {
                const testClass = {
                    name: 'Test Class',
                    code: 'TEST101',
                    sks: '2',
                    lecturer: 'Test Lecturer',
                    day: 'Senin',
                    type: 'teori',
                    startTime: '08:00',
                    endTime: '09:40',
                    room: 'R. Test',
                    color: '#4361ee'
                };
                
                try {
                    const result = await window.jadwalKuliahApp.scheduleManager.addClass(testClass);
                    console.log('Test class added:', result);
                    return result;
                } catch (error) {
                    console.error('Test error:', error);
                    throw error;
                }
            } else {
                console.error('App not ready for testing');
                return null;
            }
        };
        
        console.log('🎓 Jadwal Kuliah App Ready!');
        
    } catch (error) {
        console.error('Failed to initialize app:', error);
        
        // Show error to user
        const errorMessage = document.createElement('div');
        errorMessage.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: #ef4444;
            color: white;
            padding: 20px;
            text-align: center;
            z-index: 10000;
            font-weight: bold;
        `;
        errorMessage.innerHTML = `
            <p>Gagal memuat aplikasi. Silakan refresh halaman.</p>
            <p><small>Error: ${error.message}</small></p>
            <button onclick="location.reload()" style="
                background: white;
                color: #ef4444;
                border: none;
                padding: 10px 20px;
                border-radius: 5px;
                cursor: pointer;
                margin-top: 10px;
            ">Refresh Halaman</button>
        `;
        document.body.appendChild(errorMessage);
    }
});

// Add global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    console.error('Error at:', event.filename, 'line', event.lineno);
});

// Add unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});