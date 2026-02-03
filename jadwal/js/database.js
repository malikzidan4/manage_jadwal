// Database Handler menggunakan IndexedDB
class Database {
    constructor() {
        this.dbName = 'JadwalKuliahDB';
        this.dbVersion = 3;
        this.db = null;
    }

    // Inisialisasi database
    async initialize() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onerror = (event) => {
                console.error('Database error:', event.target.error);
                reject(event.target.error);
            };

            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('Database initialized successfully');
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Hapus store lama jika ada
                if (db.objectStoreNames.contains('classes')) {
                    db.deleteObjectStore('classes');
                }
                if (db.objectStoreNames.contains('tasks')) {
                    db.deleteObjectStore('tasks');
                }
                
                // Buat object store untuk classes
                const store = db.createObjectStore('classes', {
                    keyPath: 'id',
                    autoIncrement: true
                });

                // Buat indeks untuk pencarian
                store.createIndex('day', 'day', { unique: false });
                store.createIndex('day_time', ['day', 'startTime'], { unique: false });
                store.createIndex('code', 'code', { unique: false });
                store.createIndex('type', 'type', { unique: false });
                
                // Buat object store untuk tasks
                const taskStore = db.createObjectStore('tasks', {
                    keyPath: 'id',
                    autoIncrement: true
                });

                // Buat indeks untuk tasks
                taskStore.createIndex('classId', 'classId', { unique: false });
                taskStore.createIndex('completed', 'completed', { unique: false });
                taskStore.createIndex('dueDate', 'dueDate', { unique: false });
                
                console.log('Database schema created');
            };
        });
    }

    // Tambah kelas baru
    async addClass(classData) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction(['classes'], 'readwrite');
            const store = transaction.objectStore('classes');
            
            // Tambah timestamp
            const classWithMeta = {
                ...classData,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            const request = store.add(classWithMeta);

            request.onsuccess = (event) => {
                console.log('Class added with ID:', event.target.result);
                resolve({ ...classWithMeta, id: event.target.result });
            };

            request.onerror = (event) => {
                console.error('Error adding class:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Ambil semua kelas
    async getAllClasses() {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction(['classes'], 'readonly');
            const store = transaction.objectStore('classes');
            const request = store.getAll();

            request.onsuccess = (event) => {
                resolve(event.target.result || []);
            };

            request.onerror = (event) => {
                console.error('Error getting classes:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Ambil kelas berdasarkan hari
    async getClassesByDay(day) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction(['classes'], 'readonly');
            const store = transaction.objectStore('classes');
            const index = store.index('day');
            const request = index.getAll(day);

            request.onsuccess = (event) => {
                const classes = event.target.result || [];
                // Urutkan berdasarkan waktu
                classes.sort((a, b) => a.startTime.localeCompare(b.startTime));
                resolve(classes);
            };

            request.onerror = (event) => {
                console.error('Error getting classes by day:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Update kelas
    async updateClass(id, classData) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction(['classes'], 'readwrite');
            const store = transaction.objectStore('classes');

            // Ambil data lama dulu
            const getRequest = store.get(id);

            getRequest.onsuccess = (event) => {
                const existingClass = event.target.result;
                if (!existingClass) {
                    reject(new Error('Class not found'));
                    return;
                }

                // Update data
                const updatedClass = {
                    ...existingClass,
                    ...classData,
                    updatedAt: new Date().toISOString()
                };

                const updateRequest = store.put(updatedClass);

                updateRequest.onsuccess = () => {
                    console.log('Class updated:', id);
                    resolve(updatedClass);
                };

                updateRequest.onerror = (event) => {
                    console.error('Error updating class:', event.target.error);
                    reject(event.target.error);
                };
            };

            getRequest.onerror = (event) => {
                console.error('Error getting class for update:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Hapus kelas
    async deleteClass(id) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Convert id to number to ensure it's the correct type
            const numId = Number(id);
            console.log('[DB] Deleting class with ID:', numId, '(original:', id, ')');

            try {
                const transaction = this.db.transaction(['classes'], 'readwrite');
                const store = transaction.objectStore('classes');
                const request = store.delete(numId);

                request.onsuccess = () => {
                    console.log('[DB] ✓ Class deleted successfully:', numId);
                    resolve(true);
                };

                request.onerror = (event) => {
                    console.error('[DB] ✗ Error deleting class:', event.target.error);
                    reject(event.target.error);
                };

                transaction.onerror = (event) => {
                    console.error('[DB] ✗ Transaction error:', event.target.error);
                    reject(event.target.error);
                };

                transaction.oncomplete = () => {
                    console.log('[DB] Transaction completed for delete');
                };
            } catch (err) {
                console.error('[DB] ✗ Exception in deleteClass:', err);
                reject(err);
            }
        });
    }

    // Hapus semua kelas
    async clearAllClasses() {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            const transaction = this.db.transaction(['classes'], 'readwrite');
            const store = transaction.objectStore('classes');
            const request = store.clear();

            request.onsuccess = () => {
                console.log('All classes cleared');
                resolve(true);
            };

            request.onerror = (event) => {
                console.error('Error clearing classes:', event.target.error);
                reject(event.target.error);
            };
        });
    }

    // Backup data ke JSON
    async backupData() {
        try {
            const classes = await this.getAllClasses();
            const backupData = {
                version: '2.0',
                timestamp: new Date().toISOString(),
                count: classes.length,
                classes: classes
            };
            return backupData;
        } catch (error) {
            console.error('Error creating backup:', error);
            throw error;
        }
    }

    // Restore data dari JSON
    async restoreData(backupData) {
        try {
            // Validasi backup data
            if (!backupData.classes || !Array.isArray(backupData.classes)) {
                throw new Error('Invalid backup data format');
            }

            // Hapus data lama
            await this.clearAllClasses();

            // Tambah data baru
            const results = [];
            for (const classData of backupData.classes) {
                try {
                    // Hapus id dari data lama agar dibuat id baru
                    const { id, ...classDataWithoutId } = classData;
                    const result = await this.addClass(classDataWithoutId);
                    results.push(result);
                } catch (error) {
                    console.error('Error restoring class:', error);
                }
            }

            return {
                success: true,
                restoredCount: results.length,
                totalCount: backupData.classes.length
            };
        } catch (error) {
            console.error('Error restoring data:', error);
            throw error;
        }
    }

    // Statistik
    async getStats() {
        try {
            const classes = await this.getAllClasses();
            
            const totalCourses = classes.length;
            const totalSKS = classes.reduce((sum, cls) => sum + parseInt(cls.sks), 0);
            
            const lecturers = new Set();
            classes.forEach(cls => lecturers.add(cls.lecturer));
            
            // Kelas minggu ini (semua kelas)
            const classesThisWeek = classes.length;
            
            return {
                totalCourses,
                totalSKS,
                totalLecturers: lecturers.size,
                classesThisWeek
            };
        } catch (error) {
            console.error('Error getting stats:', error);
            throw error;
        }
    }

    // ============== TASK MANAGEMENT ==============

    // Tambah task baru
    async addTask(taskData) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Check if tasks store exists
            if (!this.db.objectStoreNames.contains('tasks')) {
                console.warn('Tasks store does not exist yet, retrying...');
                // Try again after a short delay (database might be upgrading)
                setTimeout(() => {
                    this.addTask(taskData).then(resolve).catch(reject);
                }, 500);
                return;
            }

            const transaction = this.db.transaction(['tasks'], 'readwrite');
            const store = transaction.objectStore('tasks');
            
            const taskWithMeta = {
                ...taskData,
                createdAt: new Date().toISOString(),
                completed: false
            };

            const request = store.add(taskWithMeta);

            request.onsuccess = (event) => {
                resolve({ ...taskWithMeta, id: event.target.result });
            };

            request.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }

    // Ambil semua tasks untuk sebuah class
    async getTasksByClassId(classId) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Check if tasks store exists
            if (!this.db.objectStoreNames.contains('tasks')) {
                console.warn('Tasks store does not exist, returning empty array');
                resolve([]);
                return;
            }

            const transaction = this.db.transaction(['tasks'], 'readonly');
            const store = transaction.objectStore('tasks');
            const index = store.index('classId');
            const request = index.getAll(classId);

            request.onsuccess = (event) => {
                resolve(event.target.result || []);
            };

            request.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }

    // Ambil semua tasks
    async getAllTasks() {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Check if tasks store exists
            if (!this.db.objectStoreNames.contains('tasks')) {
                console.warn('Tasks store does not exist, returning empty array');
                resolve([]);
                return;
            }

            const transaction = this.db.transaction(['tasks'], 'readonly');
            const store = transaction.objectStore('tasks');
            const request = store.getAll();

            request.onsuccess = (event) => {
                resolve(event.target.result || []);
            };

            request.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }

    // Update task
    async updateTask(id, taskData) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Check if tasks store exists
            if (!this.db.objectStoreNames.contains('tasks')) {
                reject(new Error('Tasks store not found in database. Please clear IndexedDB and refresh.'));
                return;
            }

            const transaction = this.db.transaction(['tasks'], 'readwrite');
            const store = transaction.objectStore('tasks');

            const getRequest = store.get(id);

            getRequest.onsuccess = (event) => {
                const existingTask = event.target.result;
                if (!existingTask) {
                    reject(new Error('Task not found'));
                    return;
                }

                const updatedTask = {
                    ...existingTask,
                    ...taskData
                };

                const updateRequest = store.put(updatedTask);

                updateRequest.onsuccess = () => {
                    resolve(updatedTask);
                };

                updateRequest.onerror = (event) => {
                    reject(event.target.error);
                };
            };

            getRequest.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }

    // Hapus task
    async deleteTask(id) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Check if tasks store exists
            if (!this.db.objectStoreNames.contains('tasks')) {
                resolve(true); // Silently succeed if store doesn't exist
                return;
            }

            const transaction = this.db.transaction(['tasks'], 'readwrite');
            const store = transaction.objectStore('tasks');
            const request = store.delete(id);

            request.onsuccess = () => {
                resolve(true);
            };

            request.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }

    // Hapus semua tasks untuk sebuah class
    async deleteTasksByClassId(classId) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                reject(new Error('Database not initialized'));
                return;
            }

            // Check if tasks store exists
            if (!this.db.objectStoreNames.contains('tasks')) {
                resolve(true); // Silently succeed if store doesn't exist
                return;
            }

            const transaction = this.db.transaction(['tasks'], 'readwrite');
            const store = transaction.objectStore('tasks');
            const index = store.index('classId');
            const request = index.getAll(classId);

            request.onsuccess = (event) => {
                const tasks = event.target.result || [];
                let deleted = 0;

                tasks.forEach(task => {
                    const deleteRequest = store.delete(task.id);
                    deleteRequest.onsuccess = () => {
                        deleted++;
                        if (deleted === tasks.length) {
                            resolve(true);
                        }
                    };
                });

                if (tasks.length === 0) {
                    resolve(true);
                }
            };

            request.onerror = (event) => {
                reject(event.target.error);
            };
        });
    }
}

// Export singleton instance
const database = new Database();