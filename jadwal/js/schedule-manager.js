// Schedule Manager - Handle business logic
class ScheduleManager {
    constructor() {
        this.days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
        this.months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                      "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        
        this.currentFilter = 'all';
        this.isWeekView = false;
        this.editingClassId = null;
        
        // Inisialisasi setelah database ready
        this.init();
    }

    async init() {
        try {
            await database.initialize();
            console.log('Schedule Manager initialized');
        } catch (error) {
            console.error('Error initializing Schedule Manager:', error);
        }
    }

    // Format waktu untuk display
    formatTime(time) {
        const [hours, minutes] = time.split(':');
        return `${hours}:${minutes}`;
    }

    // Tambah kelas baru
    async addClass(classData) {
        try {
            // Validasi
            if (!classData.name || !classData.day || !classData.startTime || !classData.endTime) {
                throw new Error('Data kelas tidak lengkap');
            }

            // Pastikan endTime > startTime
            if (classData.startTime >= classData.endTime) {
                throw new Error('Waktu selesai harus setelah waktu mulai');
            }

            // Tambah ke database
            const result = await database.addClass(classData);
            return result;
        } catch (error) {
            console.error('Error adding class:', error);
            throw error;
        }
    }

    // Update kelas
    async updateClass(id, classData) {
        try {
            // Validasi
            if (!classData.name || !classData.day || !classData.startTime || !classData.endTime) {
                throw new Error('Data kelas tidak lengkap');
            }

            if (classData.startTime >= classData.endTime) {
                throw new Error('Waktu selesai harus setelah waktu mulai');
            }

            // Update di database
            const result = await database.updateClass(id, classData);
            return result;
        } catch (error) {
            console.error('Error updating class:', error);
            throw error;
        }
    }

    // Hapus kelas
    async deleteClass(id) {
        try {
            const result = await database.deleteClass(id);
            return result;
        } catch (error) {
            console.error('Error deleting class:', error);
            throw error;
        }
    }

    // Ambil semua kelas
    async getAllClasses() {
        try {
            const classes = await database.getAllClasses();
            return classes;
        } catch (error) {
            console.error('Error getting all classes:', error);
            throw error;
        }
    }

    // Ambil kelas berdasarkan hari
    async getClassesByDay(day) {
        try {
            const classes = await database.getClassesByDay(day);
            return classes;
        } catch (error) {
            console.error('Error getting classes by day:', error);
            throw error;
        }
    }

    // Ambil kelas berdasarkan filter
    async getFilteredClasses() {
        try {
            const allClasses = await this.getAllClasses();
            
            if (this.currentFilter === 'all') {
                return this.groupByDay(allClasses);
            }
            
            if (this.currentFilter === 'sks') {
                const sorted = [...allClasses].sort((a, b) => parseInt(b.sks) - parseInt(a.sks));
                return this.groupByDay(sorted);
            }
            
            if (this.currentFilter === 'upcoming') {
                const now = new Date();
                const currentHour = now.getHours();
                const currentMinute = now.getMinutes();
                const currentTotalMinutes = currentHour * 60 + currentMinute;
                
                const filtered = allClasses.filter(cls => {
                    const [startHour, startMinute] = cls.startTime.split(':').map(Number);
                    const startTotalMinutes = startHour * 60 + startMinute;
                    return startTotalMinutes > currentTotalMinutes;
                });
                
                return this.groupByDay(filtered);
            }
            
            // Filter berdasarkan tipe
            const filtered = allClasses.filter(cls => cls.type === this.currentFilter);
            return this.groupByDay(filtered);
        } catch (error) {
            console.error('Error getting filtered classes:', error);
            throw error;
        }
    }

    // Kelompokkan kelas berdasarkan hari
    groupByDay(classes) {
        const grouped = {};
        this.days.forEach(day => {
            grouped[day] = [];
        });
        
        classes.forEach(cls => {
            if (grouped[cls.day]) {
                grouped[cls.day].push(cls);
            }
        });
        
        // Urutkan berdasarkan waktu di setiap hari
        this.days.forEach(day => {
            if (grouped[day]) {
                grouped[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
            }
        });
        
        return grouped;
    }

    // Ambil kelas selanjutnya
    async getNextClass() {
        try {
            const now = new Date();
            const currentDayIndex = now.getDay();
            const currentDayName = this.days[currentDayIndex === 0 ? 6 : currentDayIndex - 1];
            
            const todayClasses = await this.getClassesByDay(currentDayName);
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();
            const currentTotalMinutes = currentHour * 60 + currentMinute;
            
            let nextClass = null;
            let nextClassTimeDiff = Infinity;
            
            todayClasses.forEach(cls => {
                const [startHour, startMinute] = cls.startTime.split(':').map(Number);
                const startTotalMinutes = startHour * 60 + startMinute;
                
                if (startTotalMinutes > currentTotalMinutes && startTotalMinutes - currentTotalMinutes < nextClassTimeDiff) {
                    nextClassTimeDiff = startTotalMinutes - currentTotalMinutes;
                    nextClass = cls;
                }
            });
            
            return {
                nextClass,
                timeDiff: nextClassTimeDiff
            };
        } catch (error) {
            console.error('Error getting next class:', error);
            throw error;
        }
    }

    // Ambil statistik
    async getStats() {
        try {
            const stats = await database.getStats();
            return stats;
        } catch (error) {
            console.error('Error getting stats:', error);
            throw error;
        }
    }

    // Hapus semua kelas
    async clearAllClasses() {
        try {
            await database.clearAllClasses();
            return true;
        } catch (error) {
            console.error('Error clearing all classes:', error);
            throw error;
        }
    }

    // Backup data
    async backupData() {
        try {
            const backup = await database.backupData();
            return backup;
        } catch (error) {
            console.error('Error backing up data:', error);
            throw error;
        }
    }

    // Restore data
    async restoreData(backupData) {
        try {
            const result = await database.restoreData(backupData);
            return result;
        } catch (error) {
            console.error('Error restoring data:', error);
            throw error;
        }
    }

    // Cek apakah kelas sedang berlangsung
    isClassCurrent(cls, currentTime) {
        const [startHour, startMinute] = cls.startTime.split(':').map(Number);
        const [endHour, endMinute] = cls.endTime.split(':').map(Number);
        
        const startTotalMinutes = startHour * 60 + startMinute;
        const endTotalMinutes = endHour * 60 + endMinute;
        
        return currentTime >= startTotalMinutes && currentTime <= endTotalMinutes;
    }

    // Format countdown
    formatCountdown(seconds) {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    // ============== TASK MANAGEMENT ==============

    // Tambah task baru
    async addTask(taskData) {
        try {
            const result = await database.addTask(taskData);
            return result;
        } catch (error) {
            console.error('Error adding task:', error);
            throw error;
        }
    }

    // Ambil tasks untuk sebuah kelas
    async getTasksByClassId(classId) {
        try {
            const tasks = await database.getTasksByClassId(classId);
            return tasks;
        } catch (error) {
            console.error('Error getting tasks:', error);
            throw error;
        }
    }

    // Ambil semua tasks
    async getAllTasks() {
        try {
            const tasks = await database.getAllTasks();
            return tasks;
        } catch (error) {
            console.error('Error getting all tasks:', error);
            throw error;
        }
    }

    // Update task
    async updateTask(id, taskData) {
        try {
            const result = await database.updateTask(id, taskData);
            return result;
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    }

    // Toggle task completion
    async toggleTask(id, currentStatus) {
        try {
            const result = await database.updateTask(id, { completed: !currentStatus });
            return result;
        } catch (error) {
            console.error('Error toggling task:', error);
            throw error;
        }
    }

    // Hapus task
    async deleteTask(id) {
        try {
            const result = await database.deleteTask(id);
            return result;
        } catch (error) {
            console.error('Error deleting task:', error);
            throw error;
        }
    }

    // Hapus semua tasks untuk sebuah kelas
    async deleteTasksByClassId(classId) {
        try {
            const result = await database.deleteTasksByClassId(classId);
            return result;
        } catch (error) {
            console.error('Error deleting tasks by class ID:', error);
            throw error;
        }
    }
}

// Export singleton instance
const scheduleManager = new ScheduleManager();