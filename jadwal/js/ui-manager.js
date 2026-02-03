// UI Manager - Handle semua tampilan dan interaksi
class UIManager {
    constructor(scheduleManager) {
        this.scheduleManager = scheduleManager;
        this.currentFilter = 'all';
        this.isWeekView = false;
        this.editingClassId = null;
        this.countdownInterval = null;
    }

    async init() {
        this.cacheElements();
        this.setupEventListeners();
        this.setupTaskModalListeners();
        await this.loadInitialData();
        this.startClock();
        
        console.log('UI Manager initialized');
    }

    // Cache DOM elements
    cacheElements() {
        // Modal elements
        this.classModal = document.getElementById('classModal');
        this.importModal = document.getElementById('importModal');
        this.taskModal = document.getElementById('taskModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.classForm = document.getElementById('classForm');
        
        // Task modal elements
        this.taskModalTitle = document.getElementById('taskModalTitle');
        this.taskClassName = document.getElementById('taskClassName');
        this.tasksList = document.getElementById('tasksList');
        this.taskInput = document.getElementById('taskInput');
        this.taskDueDate = document.getElementById('taskDueDate');
        this.addTaskBtn = document.getElementById('addTaskBtn');
        this.closeTaskModalBtn = document.getElementById('closeTaskModal');
        this.closeTaskBtn = document.getElementById('closeTaskBtn');
        
        // Form elements
        this.className = document.getElementById('className');
        this.classCode = document.getElementById('classCode');
        this.classSKS = document.getElementById('classSKS');
        this.classLecturer = document.getElementById('classLecturer');
        this.classDay = document.getElementById('classDay');
        this.classType = document.getElementById('classType');
        this.startTime = document.getElementById('startTime');
        this.endTime = document.getElementById('endTime');
        this.classRoom = document.getElementById('classRoom');
        this.classColor = document.getElementById('classColor');
        this.classNotes = document.getElementById('classNotes');
        
        // Container elements
        this.scheduleContainer = document.getElementById('scheduleContainer');
        this.emptyState = document.getElementById('emptyState');
        this.nextClassDetails = document.getElementById('nextClassDetails');
        this.countdownElement = document.getElementById('countdown');
        
        // Stat elements
        this.totalCourses = document.getElementById('totalCourses');
        this.totalSKS = document.getElementById('totalSKS');
        this.classesThisWeek = document.getElementById('classesThisWeek');
        this.totalLecturers = document.getElementById('totalLecturers');
        
        // Date/time elements
        this.currentDate = document.getElementById('currentDate');
        this.currentTime = document.getElementById('currentTime');
        this.semesterProgress = document.getElementById('semesterProgress');
        this.progressText = document.getElementById('progressText');
        
        // Button elements
        this.todayBtn = document.getElementById('todayBtn');
        this.weekViewBtn = document.getElementById('weekViewBtn');
        this.addClassBtn = document.getElementById('addClassBtn');
        this.addFirstClassBtn = document.getElementById('addFirstClassBtn');
        this.exportPdfBtn = document.getElementById('exportPdfBtn');
        this.backupBtn = document.getElementById('backupBtn');
        this.restoreBtn = document.getElementById('restoreBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.importBtn = document.getElementById('importBtn');
        
        // Modal buttons
        this.closeModal = document.getElementById('closeModal');
        this.closeImportModal = document.getElementById('closeImportModal');
        this.cancelBtn = document.getElementById('cancelBtn');
        this.cancelImportBtn = document.getElementById('cancelImportBtn');
        this.saveClassBtn = document.getElementById('saveClassBtn');
        this.importDataBtn = document.getElementById('importDataBtn');
        
        // Filter buttons
        this.filterButtons = document.querySelectorAll('.filter-btn');
        
        // Loading overlay
        this.loadingOverlay = document.getElementById('loadingOverlay');
        this.loadingText = document.getElementById('loadingText');
    }

    // Setup event listeners
    setupEventListeners() {
        // Navigation buttons
        this.todayBtn.addEventListener('click', () => this.showTodayView());
        this.weekViewBtn.addEventListener('click', () => this.showWeekView());
        this.addClassBtn.addEventListener('click', () => this.openAddModal());
        if (this.addFirstClassBtn) {
            this.addFirstClassBtn.addEventListener('click', () => this.openAddModal());
        }
        
        // Action buttons
        this.backupBtn.addEventListener('click', () => this.backupData());
        this.restoreBtn.addEventListener('click', () => this.openImportModal());
        this.resetBtn.addEventListener('click', () => this.resetSchedule());
        this.importBtn.addEventListener('click', () => this.openImportModal());
        
        // Modal buttons
        this.closeModal.addEventListener('click', () => this.closeAllModals());
        this.closeImportModal.addEventListener('click', () => this.closeAllModals());
        this.cancelBtn.addEventListener('click', () => this.closeAllModals());
        this.cancelImportBtn.addEventListener('click', () => this.closeAllModals());
        
        // Form submission
        this.classForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveClass();
        });
        
        // Filter buttons
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        // Color presets
        document.querySelectorAll('.color-preset').forEach(preset => {
            preset.addEventListener('click', (e) => {
                const color = e.target.dataset.color;
                this.classColor.value = color;
                
                // Update active state
                document.querySelectorAll('.color-preset').forEach(p => {
                    p.classList.remove('active');
                });
                e.target.classList.add('active');
            });
        });
        
        // File upload
        document.getElementById('browseFileBtn').addEventListener('click', () => {
            document.getElementById('fileUpload').click();
        });
        
        document.getElementById('fileUpload').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                document.getElementById('fileName').textContent = file.name;
            }
        });
        
        // Import data
        this.importDataBtn.addEventListener('click', () => this.importData());
        
        // Semester select
        document.getElementById('semesterSelect').addEventListener('change', (e) => {
            this.updateSemesterProgress(e.target.value);
        });
        
        // Quick actions
        document.getElementById('quickAdd')?.addEventListener('click', () => this.openAddModal());
        document.getElementById('clearToday')?.addEventListener('click', () => this.clearTodayClasses());
        document.getElementById('duplicateWeek')?.addEventListener('click', () => this.showNotification('Fitur duplikasi mingguan akan segera hadir!', 'info'));
        document.getElementById('viewCalendar')?.addEventListener('click', () => this.showNotification('Tampilan kalender akan segera hadir!', 'info'));
        
        console.log('Event listeners setup complete');
    }

    // Load initial data
    async loadInitialData() {
        try {
            await this.refreshSchedule();
            await this.updateStats();
            await this.updateNextClass();
            this.updateSemesterProgress();
            
            console.log('Initial data loaded');
        } catch (error) {
            console.error('Error loading initial data:', error);
            this.showNotification('Gagal memuat data', 'danger');
        }
    }

    // Refresh schedule display
    async refreshSchedule() {
        try {
            this.showLoading('Memuat jadwal...');
            
            const groupedClasses = await this.scheduleManager.getFilteredClasses();
            const now = new Date();
            const currentDayIndex = now.getDay();
            const currentDayName = this.scheduleManager.days[currentDayIndex === 0 ? 6 : currentDayIndex - 1];
            
            console.log('Refreshing schedule, grouped classes:', groupedClasses);
            
            let scheduleHTML = '';
            
            if (this.isWeekView) {
                // Show all days
                this.scheduleManager.days.forEach(day => {
                    const classes = groupedClasses[day] || [];
                    scheduleHTML += this.createDayCard(day, classes, day === currentDayName);
                });
            } else {
                // Show only today
                const classes = groupedClasses[currentDayName] || [];
                scheduleHTML = this.createDayCard(currentDayName, classes, true);
            }
            
            this.scheduleContainer.innerHTML = scheduleHTML;
            
            // Check if empty
            const hasClasses = Object.values(groupedClasses).some(classes => classes.length > 0);
            if (!hasClasses) {
                this.emptyState.style.display = 'block';
                this.scheduleContainer.innerHTML = '';
                this.scheduleContainer.appendChild(this.emptyState);
                console.log('No classes found, showing empty state');
            } else {
                this.emptyState.style.display = 'none';
                console.log('Classes found, schedule rendered');
            }
            
            // Add event listeners to class items
            this.addClassActionListeners();
            
            this.hideLoading();
        } catch (error) {
            console.error('Error refreshing schedule:', error);
            this.hideLoading();
            this.showNotification('Gagal memuat jadwal', 'danger');
        }
    }

    // Create day card HTML
    createDayCard(dayName, classes, isToday = false) {
        const now = new Date();
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();
        const currentTotalMinutes = currentHour * 60 + currentMinute;
        
        const dateStr = this.formatDate(now, dayName);
        const dayIndicator = isToday ? '<div class="day-indicator">Hari Ini</div>' : '';
        
        let classesHTML = '';
        if (classes.length > 0) {
            classes.forEach(cls => {
                const isCurrent = isToday && this.scheduleManager.isClassCurrent(cls, currentTotalMinutes);
                const currentClass = isCurrent ? 'current' : '';
                
                classesHTML += `
                    <div class="class-item ${currentClass}" data-id="${cls.id}" style="border-left-color: ${cls.color || '#4361ee'}">
                        <div class="class-color-indicator" style="background-color: ${cls.color || '#4361ee'}"></div>
                        <div class="class-header">
                            <div class="class-time">${cls.startTime} - ${cls.endTime}</div>
                            <div class="class-actions">
                                <button class="action-btn task-btn-action" title="Kelola Tugas" data-class-id="${cls.id}" data-class-name="${cls.name}">
                                    <i class="fas fa-tasks"></i>
                                </button>
                                <button class="action-btn edit-btn" title="Edit">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="action-btn delete-btn" title="Hapus">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </div>
                        <div class="class-name">${cls.name} <span class="class-type type-${cls.type}">${cls.type}</span></div>
                        <div class="class-details">
                            <div class="class-detail">
                                <i class="fas fa-hashtag"></i>
                                <span>${cls.code}</span>
                            </div>
                            <div class="class-detail">
                                <i class="fas fa-weight"></i>
                                <span>${cls.sks} SKS</span>
                            </div>
                            <div class="class-detail">
                                <i class="fas fa-user-tie"></i>
                                <span>${cls.lecturer}</span>
                            </div>
                            <div class="class-detail">
                                <i class="fas fa-door-open"></i>
                                <span>${cls.room}</span>
                            </div>
                        </div>
                        ${cls.notes ? `<div class="class-notes"><i class="fas fa-sticky-note"></i> ${cls.notes}</div>` : ''}
                    </div>
                `;
            });
        } else {
            classesHTML = `
                <div class="empty-state-small">
                    <i class="fas fa-calendar-times"></i>
                    <p>Tidak ada kelas</p>
                </div>
            `;
        }
        
        // Calculate total SKS for the day
        const totalSKS = classes.reduce((sum, cls) => sum + parseInt(cls.sks), 0);
        
        return `
            <div class="day-card">
                <div class="day-header" style="background: linear-gradient(135deg, ${this.getDayColor(dayName)}, ${this.getDayColor(dayName, true)});">
                    ${dayIndicator}
                    <div class="day-name">${dayName}</div>
                    <div class="day-date">${dateStr} • ${totalSKS} SKS</div>
                </div>
                <div class="classes-list">
                    ${classesHTML}
                </div>
            </div>
        `;
    }

    // Add event listeners to class action buttons
    addClassActionListeners() {
        // Task buttons
        document.querySelectorAll('.task-btn-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const classId = btn.dataset.classId;
                const className = btn.dataset.className;
                console.log('[Task Button Click] classId:', classId, 'className:', className);
                this.openTaskModal(classId, className);
            });
        });

        // Edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const classItem = btn.closest('.class-item');
                const classId = classItem.dataset.id;
                this.openEditModal(classId);
            });
        });
        
        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const classItem = btn.closest('.class-item');
                const classId = classItem.dataset.id;
                
                if (confirm('Apakah Anda yakin ingin menghapus kelas ini?')) {
                    this.deleteClass(classId);
                }
            });
        });
    }

    // Format date for display
    formatDate(date, dayName) {
        const targetDate = new Date(date);
        const dayIndex = this.scheduleManager.days.indexOf(dayName);
        const currentDayIndex = date.getDay();
        const currentDayNameIndex = currentDayIndex === 0 ? 6 : currentDayIndex - 1;
        
        // Calculate date offset
        let dayDiff = dayIndex - currentDayNameIndex;
        if (dayDiff < 0) dayDiff += 7;
        
        targetDate.setDate(date.getDate() + dayDiff);
        
        const day = targetDate.getDate();
        const month = this.scheduleManager.months[targetDate.getMonth()];
        const year = targetDate.getFullYear();
        
        return `${day} ${month} ${year}`;
    }

    // Get day color
    getDayColor(dayName, dark = false) {
        const colors = {
            'Senin': dark ? '#3a0ca3' : '#4361ee',
            'Selasa': dark ? '#059669' : '#10b981',
            'Rabu': dark ? '#d97706' : '#f59e0b',
            'Kamis': dark ? '#7c3aed' : '#8b5cf6',
            'Jumat': dark ? '#dc2626' : '#ef4444',
            'Sabtu': dark ? '#0d9488' : '#06b6d4'
        };
        return colors[dayName] || (dark ? '#3a0ca3' : '#4361ee');
    }

    // Open add modal
    openAddModal() {
        console.log('Opening add modal');
        this.editingClassId = null;
        this.modalTitle.textContent = 'Tambah Kelas Baru';
        this.resetForm();
        this.classModal.classList.add('active');
        
        // Focus first field
        setTimeout(() => {
            this.className.focus();
        }, 100);
    }

    // Open edit modal
    async openEditModal(classId) {
        try {
            this.showLoading('Memuat data kelas...');
            
            const allClasses = await this.scheduleManager.getAllClasses();
            const classToEdit = allClasses.find(cls => cls.id == classId);
            
            if (!classToEdit) {
                throw new Error('Kelas tidak ditemukan');
            }
            
            this.editingClassId = classId;
            this.modalTitle.textContent = 'Edit Kelas';
            
            // Fill form
            this.className.value = classToEdit.name;
            this.classCode.value = classToEdit.code;
            this.classSKS.value = classToEdit.sks;
            this.classLecturer.value = classToEdit.lecturer;
            this.classDay.value = classToEdit.day;
            this.classType.value = classToEdit.type;
            this.startTime.value = classToEdit.startTime;
            this.endTime.value = classToEdit.endTime;
            this.classRoom.value = classToEdit.room;
            this.classNotes.value = classToEdit.notes || '';
            this.classColor.value = classToEdit.color || '#4361ee';
            
            // Set active color preset
            document.querySelectorAll('.color-preset').forEach(preset => {
                preset.classList.remove('active');
                if (preset.dataset.color === (classToEdit.color || '#4361ee')) {
                    preset.classList.add('active');
                }
            });
            
            this.classModal.classList.add('active');
            this.hideLoading();
        } catch (error) {
            console.error('Error opening edit modal:', error);
            this.hideLoading();
            this.showNotification('Gagal memuat data kelas', 'danger');
        }
    }

    // Reset form
    resetForm() {
        this.classForm.reset();
        this.classSKS.value = '2';
        this.classDay.value = 'Senin';
        this.classType.value = 'teori';
        this.startTime.value = '08:00';
        this.endTime.value = '09:40';
        this.classColor.value = '#4361ee';
        
        // Reset color presets
        document.querySelectorAll('.color-preset').forEach(preset => {
            preset.classList.remove('active');
            if (preset.dataset.color === '#4361ee') {
                preset.classList.add('active');
            }
        });
    }

    // Save class
    async saveClass() {
        try {
            console.log('Saving class...');
            
            const classData = {
                name: this.className.value.trim(),
                code: this.classCode.value.trim().toUpperCase(),
                sks: this.classSKS.value,
                lecturer: this.classLecturer.value.trim(),
                day: this.classDay.value,
                type: this.classType.value,
                startTime: this.startTime.value,
                endTime: this.endTime.value,
                room: this.classRoom.value.trim(),
                notes: this.classNotes.value.trim(),
                color: this.classColor.value
            };
            
            console.log('Class data:', classData);
            
            // Validation
            if (!classData.name) {
                this.showNotification('Nama mata kuliah harus diisi', 'warning');
                return;
            }
            
            if (!classData.code) {
                this.showNotification('Kode mata kuliah harus diisi', 'warning');
                return;
            }
            
            if (!classData.day) {
                this.showNotification('Pilih hari untuk kelas ini', 'warning');
                return;
            }
            
            if (classData.startTime >= classData.endTime) {
                this.showNotification('Waktu selesai harus setelah waktu mulai', 'warning');
                return;
            }
            
            if (this.editingClassId) {
                // Update existing class
                console.log('Updating class:', this.editingClassId);
                await this.scheduleManager.updateClass(this.editingClassId, classData);
                this.showNotification('Kelas berhasil diperbarui', 'success');
            } else {
                // Add new class
                console.log('Adding new class');
                await this.scheduleManager.addClass(classData);
                this.showNotification('Kelas berhasil ditambahkan', 'success');
            }
            
            this.closeAllModals();
            await this.refreshSchedule();
            await this.updateStats();
            await this.updateNextClass();
            
        } catch (error) {
            console.error('Error saving class:', error);
            this.showNotification('Gagal menyimpan kelas: ' + error.message, 'danger');
        }
    }

    // Delete class
    async deleteClass(classId) {
        try {
            console.log('[deleteClass] Starting delete for classId:', classId, 'type:', typeof classId);
            
            // Hapus tasks yang terkait dengan class (dengan error handling)
            try {
                console.log('[deleteClass] Attempting to delete tasks for classId:', classId);
                await this.scheduleManager.deleteTasksByClassId(classId);
                console.log('[deleteClass] Tasks deleted successfully');
            } catch (taskError) {
                console.warn('[deleteClass] Error deleting tasks:', taskError);
                // Lanjutkan delete class meskipun tasks gagal
            }
            
            // Hapus class
            console.log('[deleteClass] Attempting to delete class with ID:', classId);
            await this.scheduleManager.deleteClass(classId);
            console.log('[deleteClass] Class deleted from database');
            
            this.showNotification('Kelas berhasil dihapus', 'warning');
            
            console.log('[deleteClass] Refreshing schedule...');
            await this.refreshSchedule();
            console.log('[deleteClass] Schedule refreshed');
            
            await this.updateStats();
            await this.updateNextClass();
            
            console.log('[deleteClass] Delete completed successfully');
        } catch (error) {
            console.error('[deleteClass] Error deleting class:', error);
            this.showNotification('Gagal menghapus kelas', 'danger');
        }
    }

    // Update stats display
    async updateStats() {
        try {
            const stats = await this.scheduleManager.getStats();
            this.totalCourses.textContent = stats.totalCourses;
            this.totalSKS.textContent = stats.totalSKS;
            this.classesThisWeek.textContent = stats.classesThisWeek;
            this.totalLecturers.textContent = stats.totalLecturers;
        } catch (error) {
            console.error('Error updating stats:', error);
        }
    }

    // Update next class display
    async updateNextClass() {
        try {
            const { nextClass, timeDiff } = await this.scheduleManager.getNextClass();
            
            if (nextClass) {
                this.nextClassDetails.innerHTML = `
                    <div class="next-class-info">
                        <div class="next-class-name">${nextClass.name} (${nextClass.code})</div>
                        <div class="next-class-details">
                            <div class="next-class-detail">
                                <i class="fas fa-clock"></i>
                                <span>${nextClass.startTime} - ${nextClass.endTime}</span>
                            </div>
                            <div class="next-class-detail">
                                <i class="fas fa-door-open"></i>
                                <span>${nextClass.room}</span>
                            </div>
                            <div class="next-class-detail">
                                <i class="fas fa-user-tie"></i>
                                <span>${nextClass.lecturer}</span>
                            </div>
                        </div>
                    </div>
                `;
                
                // Start countdown
                this.startCountdown(timeDiff * 60);
            } else {
                this.nextClassDetails.innerHTML = `
                    <div class="empty-next-class">
                        <i class="fas fa-calendar-check"></i>
                        <p>Tidak ada kelas tersisa hari ini</p>
                    </div>
                `;
                this.countdownElement.textContent = "--:--:--";
            }
        } catch (error) {
            console.error('Error updating next class:', error);
        }
    }

    // Start countdown timer
    startCountdown(initialSeconds) {
        // Clear previous interval
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
        
        let seconds = initialSeconds;
        
        const updateCountdown = () => {
            if (seconds <= 0) {
                clearInterval(this.countdownInterval);
                this.countdownElement.textContent = "00:00:00";
                this.updateNextClass(); // Refresh to get next class
                return;
            }
            
            this.countdownElement.textContent = this.scheduleManager.formatCountdown(seconds);
            seconds--;
        };
        
        updateCountdown();
        this.countdownInterval = setInterval(updateCountdown, 1000);
    }

    // Start clock
    startClock() {
        const updateClock = () => {
            const now = new Date();
            const dayName = this.scheduleManager.days[now.getDay() === 0 ? 6 : now.getDay() - 1];
            const date = now.getDate();
            const month = this.scheduleManager.months[now.getMonth()];
            const year = now.getFullYear();
            
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            const seconds = now.getSeconds().toString().padStart(2, '0');
            
            this.currentDate.textContent = `${dayName}, ${date} ${month} ${year}`;
            this.currentTime.textContent = `${hours}:${minutes}:${seconds}`;
        };
        
        updateClock();
        setInterval(updateClock, 1000);
    }

    // Update semester progress
    updateSemesterProgress(semester = document.getElementById('semesterSelect').value) {
        const now = new Date();
        const month = now.getMonth();
        let progress = 0;
        
        const isOddSemester = semester % 2 === 1;
        
        if (isOddSemester) {
            // Semester ganjil: Agustus (7) - Desember (11)
            if (month >= 7 && month <= 11) {
                progress = ((month - 7) / 5) * 100;
            } else if (month < 7) {
                progress = 0;
            } else {
                progress = 100;
            }
        } else {
            // Semester genap: Februari (1) - Juni (5)
            if (month >= 1 && month <= 5) {
                progress = ((month - 1) / 5) * 100;
            } else if (month < 1) {
                progress = 0;
            } else {
                progress = 100;
            }
        }
        
        progress = Math.min(Math.max(progress, 0), 100);
        this.semesterProgress.style.width = `${progress}%`;
        this.progressText.textContent = `${Math.round(progress)}%`;
    }

    // Set filter
    async setFilter(filter) {
        this.currentFilter = filter;
        this.scheduleManager.currentFilter = filter;
        
        // Update active state
        this.filterButtons.forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            }
        });
        
        await this.refreshSchedule();
    }

    // Show today view
    async showTodayView() {
        this.isWeekView = false;
        this.todayBtn.classList.add('btn-primary');
        this.weekViewBtn.classList.remove('btn-primary');
        await this.refreshSchedule();
    }

    // Show week view
    async showWeekView() {
        this.isWeekView = true;
        this.weekViewBtn.classList.add('btn-primary');
        this.todayBtn.classList.remove('btn-primary');
        await this.refreshSchedule();
    }

    // Close all modals
    closeAllModals() {
        this.classModal.classList.remove('active');
        this.importModal.classList.remove('active');
        this.editingClassId = null;
    }

    // Open import modal
    openImportModal() {
        document.getElementById('fileName').textContent = '';
        document.getElementById('jsonPaste').value = '';
        document.getElementById('fileUpload').value = '';
        this.importModal.classList.add('active');
    }

    // Import data
    async importData() {
        try {
            const fileInput = document.getElementById('fileUpload');
            const jsonText = document.getElementById('jsonPaste').value.trim();
            
            let backupData;
            
            if (fileInput.files.length > 0) {
                const file = fileInput.files[0];
                const text = await this.readFileAsText(file);
                backupData = JSON.parse(text);
            } else if (jsonText) {
                backupData = JSON.parse(jsonText);
            } else {
                this.showNotification('Pilih file atau tempel data JSON', 'warning');
                return;
            }
            
            if (!confirm('Import data akan menimpa jadwal saat ini. Lanjutkan?')) {
                return;
            }
            
            this.showLoading('Mengimport data...');
            const result = await this.scheduleManager.restoreData(backupData);
            
            this.closeAllModals();
            await this.refreshSchedule();
            await this.updateStats();
            await this.updateNextClass();
            
            this.showNotification(`Data berhasil diimport! ${result.restoredCount} dari ${result.totalCount} kelas dipulihkan.`, 'success');
        } catch (error) {
            console.error('Error importing data:', error);
            this.showNotification('Gagal mengimport data: ' + error.message, 'danger');
        } finally {
            this.hideLoading();
        }
    }

    // Read file as text
    readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e.target.error);
            reader.readAsText(file);
        });
    }

    // Backup data
    async backupData() {
        try {
            this.showLoading('Membuat backup...');
            const backup = await this.scheduleManager.backupData();
            
            const dataStr = JSON.stringify(backup, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
            
            const now = new Date();
            const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`;
            const filename = `backup-jadwal-${dateStr}.json`;
            
            const link = document.createElement('a');
            link.href = dataUri;
            link.download = filename;
            link.click();
            
            this.showNotification('Backup berhasil disimpan!', 'success');
        } catch (error) {
            console.error('Error backing up data:', error);
            this.showNotification('Gagal membuat backup', 'danger');
        } finally {
            this.hideLoading();
        }
    }

    // Reset schedule
    async resetSchedule() {
        if (!confirm('Apakah Anda yakin ingin menghapus semua jadwal? Tindakan ini tidak dapat dibatalkan.')) {
            return;
        }
        
        try {
            this.showLoading('Menghapus jadwal...');
            await this.scheduleManager.clearAllClasses();
            
            await this.refreshSchedule();
            await this.updateStats();
            await this.updateNextClass();
            
            this.showNotification('Semua jadwal telah dihapus', 'warning');
        } catch (error) {
            console.error('Error resetting schedule:', error);
            this.showNotification('Gagal menghapus jadwal', 'danger');
        } finally {
            this.hideLoading();
        }
    }

    // Clear today's classes
    async clearTodayClasses() {
        const now = new Date();
        const currentDayIndex = now.getDay();
        const currentDayName = this.scheduleManager.days[currentDayIndex === 0 ? 6 : currentDayIndex - 1];
        
        try {
            const todayClasses = await this.scheduleManager.getClassesByDay(currentDayName);
            
            if (todayClasses.length === 0) {
                this.showNotification(`Tidak ada kelas hari ${currentDayName}`, 'info');
                return;
            }
            
            if (!confirm(`Hapus semua ${todayClasses.length} kelas hari ${currentDayName}?`)) {
                return;
            }
            
            this.showLoading('Menghapus kelas...');
            
            // Delete each class
            for (const cls of todayClasses) {
                await this.scheduleManager.deleteClass(cls.id);
            }
            
            await this.refreshSchedule();
            await this.updateStats();
            await this.updateNextClass();
            
            this.showNotification(`Semua kelas hari ${currentDayName} telah dihapus`, 'warning');
        } catch (error) {
            console.error('Error clearing today classes:', error);
            this.showNotification('Gagal menghapus kelas', 'danger');
        } finally {
            this.hideLoading();
        }
    }

    // Show loading
    showLoading(message = 'Memproses...') {
        this.loadingText.textContent = message;
        this.loadingOverlay.classList.add('active');
    }

    // Hide loading
    hideLoading() {
        this.loadingOverlay.classList.remove('active');
    }

    // Show notification
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : type === 'danger' ? 'times-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : type === 'danger' ? '#ef4444' : '#3b82f6'};
            color: white;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Hapus setelah 3 detik
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // ============== TASK MANAGEMENT ==============

    // Open task modal untuk sebuah kelas
    async openTaskModal(classId, className) {
        try {
            console.log('[openTaskModal] Starting with classId:', classId, 'className:', className);
            
            this.currentTaskClassId = classId;
            
            // Validasi elements
            console.log('[openTaskModal] Checking modal elements...');
            console.log('[openTaskModal] taskModal:', !!this.taskModal);
            console.log('[openTaskModal] taskClassName:', !!this.taskClassName);
            console.log('[openTaskModal] tasksList:', !!this.tasksList);
            
            if (!this.taskModal || !this.taskClassName || !this.tasksList) {
                console.error('Task modal elements not found:', {
                    taskModal: this.taskModal,
                    taskClassName: this.taskClassName,
                    tasksList: this.tasksList
                });
                this.showNotification('Error: Modal elements not found', 'danger');
                return;
            }
            
            console.log('[openTaskModal] Setting class name to:', className);
            this.taskClassName.textContent = className;
            
            // Ambil tasks untuk kelas ini
            console.log('[openTaskModal] Fetching tasks for classId:', classId);
            console.log('[openTaskModal] scheduleManager available:', !!this.scheduleManager);
            
            const tasks = await this.scheduleManager.getTasksByClassId(classId);
            console.log('[openTaskModal] Tasks retrieved:', tasks.length, 'items');
            
            if (tasks.length === 0) {
                console.log('[openTaskModal] No tasks, showing empty state');
                this.tasksList.innerHTML = `
                    <div class="empty-tasks">
                        <i class="fas fa-tasks"></i>
                        <p>Belum ada tugas</p>
                    </div>
                `;
            } else {
                console.log('[openTaskModal] Rendering', tasks.length, 'tasks');
                this.tasksList.innerHTML = '';
                tasks.forEach((task, index) => {
                    console.log('[openTaskModal] Adding task', index + 1, ':', task.title);
                    this.addTaskItemToList(task);
                });
            }
            
            console.log('[openTaskModal] Adding active class to modal');
            this.taskModal.classList.add('active');
            console.log('[openTaskModal] Modal opened successfully');
        } catch (error) {
            console.error('[openTaskModal] ERROR:', error);
            console.error('[openTaskModal] Error message:', error.message);
            console.error('[openTaskModal] Error stack:', error.stack);
            this.showNotification('Gagal membuka modal tugas', 'danger');
        }
    }

    // Close task modal
    closeTaskModal() {
        if (this.taskModal) {
            this.taskModal.classList.remove('active');
        }
        this.currentTaskClassId = null;
    }

    // Add task item to list
    addTaskItemToList(task) {
        if (!this.tasksList) {
            console.error('tasksList element not found');
            return;
        }

        // Clear empty state if it exists
        const emptyState = this.tasksList.querySelector('.empty-tasks');
        if (emptyState) {
            emptyState.remove();
        }

        const dueDate = task.dueDate ? new Date(task.dueDate) : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let dueDateText = '';
        let isOverdue = false;
        
        if (dueDate) {
            const dueDateFormatted = dueDate.toLocaleDateString('id-ID');
            dueDate.setHours(0, 0, 0, 0);
            
            if (dueDate.getTime() === today.getTime()) {
                dueDateText = 'Hari ini';
            } else if (dueDate.getTime() < today.getTime() && !task.completed) {
                dueDateText = `Jatuh tempo: ${dueDateFormatted}`;
                isOverdue = true;
            } else if (dueDate.getTime() > today.getTime()) {
                dueDateText = dueDateFormatted;
            }
        }

        const taskItem = document.createElement('div');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.taskId = task.id;
        
        taskItem.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <div class="task-content">
                <div class="task-title">${this.escapeHtml(task.title)}</div>
                ${dueDateText ? `<div class="task-due-info ${isOverdue ? 'overdue' : ''}">
                    <i class="fas fa-calendar"></i> ${dueDateText}
                </div>` : ''}
            </div>
            <div class="task-actions">
                <button class="task-btn delete" title="Hapus tugas">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        // Event listeners
        const checkbox = taskItem.querySelector('.task-checkbox');
        checkbox.addEventListener('change', async () => {
            await this.toggleTask(task.id, task.completed);
        });

        const deleteBtn = taskItem.querySelector('.task-btn.delete');
        deleteBtn.addEventListener('click', async () => {
            await this.deleteTask(task.id);
        });

        this.tasksList.appendChild(taskItem);
    }

    // Add new task
    async addNewTask(title, dueDate = null) {
        if (!title.trim()) {
            this.showNotification('Masukkan judul tugas', 'warning');
            return;
        }

        if (!this.currentTaskClassId) {
            this.showNotification('Kelas tidak ditemukan', 'danger');
            return;
        }

        try {
            const taskData = {
                classId: this.currentTaskClassId,
                title: title.trim(),
                dueDate: dueDate || null,
                completed: false
            };

            const newTask = await this.scheduleManager.addTask(taskData);
            this.addTaskItemToList(newTask);
            
            // Clear input
            document.getElementById('taskInput').value = '';
            document.getElementById('taskDueDate').value = '';
            
            this.showNotification('Tugas berhasil ditambahkan', 'success');
        } catch (error) {
            console.error('Error adding task:', error);
            this.showNotification('Gagal menambahkan tugas', 'danger');
        }
    }

    // Toggle task completion
    async toggleTask(taskId, currentStatus) {
        try {
            const task = await this.scheduleManager.toggleTask(taskId, currentStatus);
            
            const taskItem = document.querySelector(`[data-task-id="${taskId}"]`);
            if (taskItem) {
                if (task.completed) {
                    taskItem.classList.add('completed');
                } else {
                    taskItem.classList.remove('completed');
                }
            }

            const message = task.completed ? 'Tugas ditandai selesai' : 'Tugas ditandai belum selesai';
            this.showNotification(message, 'success');
        } catch (error) {
            console.error('Error toggling task:', error);
            this.showNotification('Gagal mengubah status tugas', 'danger');
        }
    }

    // Delete task
    async deleteTask(taskId) {
        try {
            if (!confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
                return;
            }

            await this.scheduleManager.deleteTask(taskId);
            
            const taskItem = document.querySelector(`[data-task-id="${taskId}"]`);
            if (taskItem) {
                taskItem.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    taskItem.remove();
                    
                    // Check if list is empty
                    if (this.tasksList && this.tasksList.children.length === 0) {
                        this.tasksList.innerHTML = `
                            <div class="empty-tasks">
                                <i class="fas fa-tasks"></i>
                                <p>Belum ada tugas</p>
                            </div>
                        `;
                    }
                }, 300);
            }
            
            this.showNotification('Tugas berhasil dihapus', 'success');
        } catch (error) {
            console.error('Error deleting task:', error);
            this.showNotification('Gagal menghapus tugas', 'danger');
        }
    }

    // Setup task modal event listeners
    setupTaskModalListeners() {
        try {
            if (this.closeTaskModalBtn) {
                this.closeTaskModalBtn.addEventListener('click', () => this.closeTaskModal());
            }

            if (this.closeTaskBtn) {
                this.closeTaskBtn.addEventListener('click', () => this.closeTaskModal());
            }

            if (this.addTaskBtn) {
                this.addTaskBtn.addEventListener('click', () => {
                    if (this.taskInput && this.taskDueDate) {
                        const title = this.taskInput.value;
                        const dueDate = this.taskDueDate.value;
                        this.addNewTask(title, dueDate);
                    }
                });
            }

            if (this.taskInput) {
                this.taskInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter' && this.taskDueDate) {
                        const title = this.taskInput.value;
                        const dueDate = this.taskDueDate.value;
                        this.addNewTask(title, dueDate);
                    }
                });
            }

            // Close modal when clicking outside
            if (this.taskModal) {
                this.taskModal.addEventListener('click', (e) => {
                    if (e.target === this.taskModal) {
                        this.closeTaskModal();
                    }
                });
            }

            console.log('Task modal listeners setup successfully');
        } catch (error) {
            console.error('Error setting up task modal listeners:', error);
        }
    }

    // Escape HTML untuk prevent XSS
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
}

// Export class (not instance)
// Instances will be created in main.js