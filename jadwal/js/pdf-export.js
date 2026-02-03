// PDF Export Manager
class PDFExportManager {
    constructor(scheduleManager, uiManager) {
        this.scheduleManager = scheduleManager;
        this.uiManager = uiManager;
    }

    // Generate and download PDF
    async generatePDF() {
        try {
            this.uiManager.showLoading('Membuat PDF...');
            
            // Get all classes
            const allClasses = await this.scheduleManager.getAllClasses();
            const stats = await this.scheduleManager.getStats();
            
            // Create PDF content
            const pdfContent = this.createPDFContent(allClasses, stats);
            
            // Generate PDF
            await this.downloadPDF(pdfContent);
            
            this.uiManager.hideLoading();
            this.uiManager.showNotification('PDF berhasil diunduh!', 'success');
        } catch (error) {
            console.error('Error generating PDF:', error);
            this.uiManager.hideLoading();
            this.uiManager.showNotification('Gagal membuat PDF: ' + error.message, 'danger');
        }
    }

    // Create PDF content HTML
    createPDFContent(classes, stats) {
        const now = new Date();
        const dateStr = `${now.getDate()} ${this.scheduleManager.months[now.getMonth()]} ${now.getFullYear()}`;
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const semester = document.getElementById('semesterSelect').value;
        
        // Group classes by day
        const groupedClasses = {};
        this.scheduleManager.days.forEach(day => {
            groupedClasses[day] = classes.filter(cls => cls.day === day);
            groupedClasses[day].sort((a, b) => a.startTime.localeCompare(b.startTime));
        });
        
        let content = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Jadwal Kuliah - Sistem Informasi</title>
                <style>
                    @page { margin: 15mm; }
                    body { 
                        font-family: Arial, sans-serif; 
                        margin: 0;
                        padding: 0;
                        color: #333;
                        background: white;
                    }
                    
                    .header {
                        text-align: center;
                        margin-bottom: 30px;
                        padding-bottom: 20px;
                        border-bottom: 3px solid #4361ee;
                    }
                    
                    .header h1 {
                        color: #3a0ca3;
                        margin-bottom: 10px;
                        font-size: 28px;
                    }
                    
                    .header-info {
                        display: flex;
                        justify-content: center;
                        gap: 20px;
                        margin-top: 15px;
                        font-size: 14px;
                        color: #666;
                    }
                    
                    .stats {
                        display: flex;
                        justify-content: space-around;
                        background: #f5f7fa;
                        border-radius: 10px;
                        padding: 20px;
                        margin: 20px 0;
                        border: 1px solid #e2e8f0;
                    }
                    
                    .stat-item {
                        text-align: center;
                    }
                    
                    .stat-number {
                        font-size: 24px;
                        font-weight: bold;
                        color: #3a0ca3;
                        display: block;
                    }
                    
                    .stat-label {
                        font-size: 14px;
                        color: #666;
                    }
                    
                    .day-section {
                        margin-bottom: 25px;
                        page-break-inside: avoid;
                    }
                    
                    .day-title {
                        background: #4361ee;
                        color: white;
                        padding: 12px 20px;
                        border-radius: 8px;
                        font-size: 18px;
                        font-weight: bold;
                        margin-bottom: 15px;
                    }
                    
                    .class-row {
                        border: 1px solid #e2e8f0;
                        border-radius: 8px;
                        padding: 15px;
                        margin-bottom: 12px;
                        background: white;
                    }
                    
                    .class-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        margin-bottom: 10px;
                        padding-bottom: 8px;
                        border-bottom: 1px solid #e2e8f0;
                    }
                    
                    .class-time {
                        font-weight: bold;
                        color: #4361ee;
                        font-size: 14px;
                    }
                    
                    .class-meta {
                        display: flex;
                        gap: 10px;
                    }
                    
                    .badge {
                        padding: 4px 10px;
                        border-radius: 12px;
                        font-size: 12px;
                        font-weight: bold;
                    }
                    
                    .badge-sks {
                        background: #e0e7ff;
                        color: #3a0ca3;
                    }
                    
                    .badge-type {
                        background: #dcfce7;
                        color: #059669;
                    }
                    
                    .class-name {
                        font-weight: bold;
                        font-size: 16px;
                        margin-bottom: 8px;
                        color: #1e293b;
                    }
                    
                    .class-details {
                        font-size: 13px;
                        color: #64748b;
                        line-height: 1.5;
                    }
                    
                    .footer {
                        text-align: center;
                        margin-top: 40px;
                        padding-top: 20px;
                        border-top: 1px solid #e2e8f0;
                        color: #666;
                        font-size: 12px;
                    }
                    
                    @media print {
                        body { padding: 10px; }
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>JADWAL KULIAH - SISTEM INFORMASI</h1>
                    <p>Fakultas Ilmu Komputer - Universitas Gunadarma</p>
                    <div class="header-info">
                        <span>Semester: ${semester}</span>
                        <span>•</span>
                        <span>Tanggal: ${dateStr}</span>
                        <span>•</span>
                        <span>Total SKS: ${stats.totalSKS}</span>
                    </div>
                </div>
                
                <div class="stats">
                    <div class="stat-item">
                        <span class="stat-number">${stats.totalCourses}</span>
                        <span class="stat-label">Mata Kuliah</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${stats.totalSKS}</span>
                        <span class="stat-label">Total SKS</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${stats.totalLecturers}</span>
                        <span class="stat-label">Dosen</span>
                    </div>
                </div>
        `;
        
        // Add classes for each day
        let hasClasses = false;
        this.scheduleManager.days.forEach(day => {
            const dayClasses = groupedClasses[day];
            if (dayClasses.length > 0) {
                hasClasses = true;
                content += `
                    <div class="day-section">
                        <div class="day-title">${day}</div>
                `;
                
                dayClasses.forEach(cls => {
                    const typeBadgeColor = cls.type === 'teori' ? '#dbeafe' : 
                                          cls.type === 'praktikum' ? '#dcfce7' : '#fef3c7';
                    const typeBadgeTextColor = cls.type === 'teori' ? '#1d4ed8' : 
                                              cls.type === 'praktikum' ? '#059669' : '#92400e';
                    
                    content += `
                        <div class="class-row">
                            <div class="class-header">
                                <div class="class-time">${cls.startTime} - ${cls.endTime}</div>
                                <div class="class-meta">
                                    <span class="badge badge-sks">${cls.sks} SKS</span>
                                    <span class="badge badge-type" style="background: ${typeBadgeColor}; color: ${typeBadgeTextColor};">${cls.type}</span>
                                </div>
                            </div>
                            <div class="class-name">${cls.name}</div>
                            <div class="class-details">
                                <strong>Kode:</strong> ${cls.code}<br>
                                <strong>Dosen:</strong> ${cls.lecturer}<br>
                                <strong>Ruangan:</strong> ${cls.room}
                                ${cls.notes ? `<br><strong>Catatan:</strong> ${cls.notes}` : ''}
                            </div>
                        </div>
                    `;
                });
                
                content += '</div>';
            }
        });
        
        if (!hasClasses) {
            content += `
                <div style="text-align: center; padding: 50px 20px; color: #666;">
                    <div style="font-size: 48px; margin-bottom: 20px;">📚</div>
                    <h3 style="color: #999;">Belum ada jadwal kuliah</h3>
                    <p>Tambahkan jadwal kuliah terlebih dahulu di aplikasi</p>
                </div>
            `;
        }
        
        content += `
                <div class="footer">
                    <p>Dicetak dari Aplikasi Jadwal Kuliah v2.0</p>
                    <p>© ${now.getFullYear()} - Sistem Informasi - Universitas Gunadarma</p>
                    <p>Dicetak pada: ${dateStr} ${timeStr}</p>
                </div>
            </body>
            </html>
        `;
        
        return content;
    }

    // Download PDF using jsPDF and html2canvas
    async downloadPDF(htmlContent) {
        return new Promise((resolve, reject) => {
            // Check if libraries are available
            if (typeof window.jspdf === 'undefined' || typeof html2canvas === 'undefined') {
                reject(new Error('PDF libraries not loaded. Please check if jsPDF and html2canvas are included.'));
                return;
            }
            
            // Create temporary element for rendering
            const tempDiv = document.createElement('div');
            tempDiv.style.position = 'absolute';
            tempDiv.style.left = '-9999px';
            tempDiv.style.width = '210mm';
            tempDiv.style.padding = '20mm';
            tempDiv.style.background = 'white';
            tempDiv.style.fontFamily = 'Arial, sans-serif';
            tempDiv.style.color = '#000';
            
            tempDiv.innerHTML = htmlContent;
            document.body.appendChild(tempDiv);
            
            // Wait for content to render
            setTimeout(() => {
                html2canvas(tempDiv, {
                    scale: 2,
                    useCORS: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    allowTaint: true
                }).then(canvas => {
                    const { jsPDF } = window.jspdf;
                    const pdf = new jsPDF({
                        orientation: 'portrait',
                        unit: 'mm',
                        format: 'a4'
                    });
                    
                    const imgData = canvas.toDataURL('image/jpeg', 1.0);
                    const imgWidth = 210;
                    const imgHeight = canvas.height * imgWidth / canvas.width;
                    
                    pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
                    
                    // Save PDF
                    const now = new Date();
                    const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`;
                    pdf.save(`Jadwal-Kuliah-${dateStr}.pdf`);
                    
                    // Cleanup
                    document.body.removeChild(tempDiv);
                    resolve();
                }).catch(error => {
                    console.error('Error generating canvas:', error);
                    document.body.removeChild(tempDiv);
                    reject(error);
                });
            }, 500);
        });
    }
}

// Export class (not instance)
// Instances will be created in main.js