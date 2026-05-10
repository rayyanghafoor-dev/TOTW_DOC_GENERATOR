const COMPANY_INFO = {
    name: 'Tutor On The Way',
    address: 'G8, Plaza 92D, DD Commercial, Bahria, Lahore, Pakistan, 53720',
    whatsapp: '+92 306 8707075',
    email: 'info@tutorontheway.com',
    phone: '+92 306 8707075'
};

const BANK_INFO_INVOICE = {
    name: 'Bank Alfalah',
    accountTitle: 'TUTOR ON THE WAY',
    accountNumber: '06531010873251',
    iban: 'PK16ALFH0653001010873251'
};

const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.getAttribute('data-tab');
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(tabName).classList.add('active');
    });
});

const invoiceForm = document.getElementById('invoiceForm');
const invoicePreview = document.getElementById('invoicePreview');
const downloadInvoiceBtn = document.getElementById('downloadInvoice');
const studentsContainer = document.getElementById('studentsContainer');
const addStudentBtn = document.getElementById('addStudentBtn');

invoiceForm.addEventListener('submit', (e) => {
    e.preventDefault();
    generateInvoicePreview();
});

function getStudentRows() {
    return Array.from(studentsContainer.querySelectorAll('[data-student-row]'));
}

function updateRemoveButtonsVisibility() {
    const rows = getStudentRows();
    rows.forEach((row, idx) => {
        const btn = row.querySelector('[data-remove-student]');
        if (!btn) return;
        btn.style.display = rows.length > 1 ? 'inline-flex' : 'none';
        btn.disabled = rows.length <= 1;
        btn.setAttribute('aria-label', `Remove student ${idx + 1}`);
    });
}

function createStudentRow() {
    const row = document.createElement('div');
    row.className = 'student-row';
    row.setAttribute('data-student-row', '');
    row.innerHTML = `
        <div class="form-group">
            <label>Student Name *</label>
            <input type="text" class="studentName" required />
        </div>
        <div class="form-group">
            <label>Class</label>
            <input type="text" class="studentClass" />
        </div>
        <div class="form-group">
            <label>Fee Description *</label>
            <input type="text" class="feeDescription" required />
        </div>
        <div class="form-group">
            <label>Fee Amount (PKR) *</label>
            <input type="number" class="feeAmount" min="0" step="0.01" required />
        </div>
        <button type="button" class="btn-remove-student" data-remove-student>
            Remove student
        </button>
    `;
    return row;
}

if (addStudentBtn) {
    addStudentBtn.addEventListener('click', () => {
        const row = createStudentRow();
        studentsContainer.appendChild(row);
        updateRemoveButtonsVisibility();
        const nameInput = row.querySelector('.studentName');
        if (nameInput) nameInput.focus();
    });
}

if (studentsContainer) {
    studentsContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove-student]');
        if (!btn) return;
        const row = btn.closest('[data-student-row]');
        if (!row) return;
        row.remove();
        updateRemoveButtonsVisibility();
    });
}

const INVOICE_STUDENT_FIELD_ORDER = ['.studentName', '.studentClass', '.feeDescription', '.feeAmount'];

if (studentsContainer) {
    studentsContainer.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        if (!(e.target instanceof HTMLInputElement)) return;
        const row = e.target.closest('[data-student-row]');
        if (!row) return;
        e.preventDefault();

        const fields = INVOICE_STUDENT_FIELD_ORDER.map((sel) => row.querySelector(sel)).filter(Boolean);
        const idx = fields.indexOf(e.target);
        if (idx >= 0 && idx < fields.length - 1) {
            fields[idx + 1].focus();
            return;
        }

        const rows = [...studentsContainer.querySelectorAll('[data-student-row]')];
        const rowIdx = rows.indexOf(row);
        if (rowIdx >= 0 && rowIdx < rows.length - 1) {
            const nextName = rows[rowIdx + 1].querySelector('.studentName');
            nextName?.focus();
            return;
        }

        document.getElementById('discount')?.focus();
    });
}

function generateInvoicePreview() {
    const parentName = document.getElementById('parentName').value;
    const parentPhone = document.getElementById('parentPhone').value;
    const invoiceDate = document.getElementById('invoiceDate').value;
    const dueDate = document.getElementById('dueDate').value;

    const students = getStudentRows().map((row) => {
        const studentName = (row.querySelector('.studentName')?.value || '').trim();
        const studentClass = (row.querySelector('.studentClass')?.value || '').trim() || 'N/A';
        const feeDescription = (row.querySelector('.feeDescription')?.value || '').trim();
        const feeAmount = parseFloat(row.querySelector('.feeAmount')?.value) || 0;
        return { studentName, studentClass, feeDescription, feeAmount };
    });

    const discount = parseFloat(document.getElementById('discount').value) || 0;

    const totalFees = students.reduce((sum, s) => sum + (Number.isFinite(s.feeAmount) ? s.feeAmount : 0), 0);
    const totalAmount = Math.max(0, totalFees - discount);

    const invoiceDateFormatted = formatDate(invoiceDate);
    const dueDateFormatted = formatDate(dueDate);

    const studentRowsHTML = students.map((s) => `
        <tr>
            <td>${escapeHTML(s.studentName)}</td>
            <td>${escapeHTML(s.studentClass)}</td>
            <td>${escapeHTML(s.feeDescription)}</td>
            <td class="invoice-table-right">${formatPKR(s.feeAmount)}</td>
        </tr>
    `).join('');

    const invoiceHTML = `
        <div class="invoice-document">

            <div class="invoice-header">
                <div>
                    <div class="invoice-title">STUDENT INVOICE</div>
                </div>
                <div class="invoice-logo">
                    <img src="assets/invoice-logo.png" alt="TOTW" />
                </div>
            </div>


            <div class="invoice-company-info">
                <div class="company-name">${COMPANY_INFO.name}</div>
                <div class="company-detail">Address: ${COMPANY_INFO.address}</div>
                <div class="company-detail">WhatsApp: ${COMPANY_INFO.whatsapp}</div>
                <div class="company-detail">Email: ${COMPANY_INFO.email}</div>
            </div>


            <div class="invoice-two-cols">
                <div class="info-column">
                    <h3>Parent Information</h3>
                    <div class="info-item">
                        <span class="info-item-label">Name:</span>
                        <span class="info-item-value">${parentName}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-item-label">Phone:</span>
                        <span class="info-item-value">${parentPhone}</span>
                    </div>
                </div>
                <div class="info-column">
                    <h3>Invoice Details</h3>
                    <div class="info-item">
                        <span class="info-item-label">Invoice Date:</span>
                        <span class="info-item-value">${invoiceDateFormatted}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-item-label">Due Date:</span>
                        <span class="info-item-value">${dueDateFormatted}</span>
                    </div>
                </div>
            </div>


            <div class="invoice-table-section">
                <div class="invoice-table-title">Students & Fee Details</div>
                <table class="invoice-table">
                    <thead>
                        <tr>
                            <th>Student Name</th>
                            <th>Class</th>
                            <th>Description</th>
                            <th class="invoice-table-right">Amount (PKR)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${studentRowsHTML}
                    </tbody>
                </table>
            </div>


            <div class="invoice-totals">
                <div class="total-row">
                    <div class="total-label">Total Fees:</div>
                    <div class="total-amount">PKR ${formatPKR(totalFees)}</div>
                </div>
                ${discount > 0 ? `
                    <div class="total-row discount">
                        <div class="total-label">Discount:</div>
                        <div class="total-amount">- PKR ${formatPKR(discount)}</div>
                    </div>
                ` : ''}
                <div class="total-row final">
                    <div class="total-label">Total Amount:</div>
                    <div class="total-amount">PKR ${formatPKR(totalAmount)}</div>
                </div>
            </div>


            <div class="invoice-footer">
                <div style="margin-bottom: 15px; font-weight: 600; color: #333;">Bank Details</div>
                <div style="margin-bottom: 8px;"><strong>Bank Name:</strong> ${BANK_INFO_INVOICE.name}</div>
                <div style="margin-bottom: 8px;"><strong>Account Title:</strong> ${BANK_INFO_INVOICE.accountTitle}</div>
                <div style="margin-bottom: 8px;"><strong>Account Number:</strong> ${BANK_INFO_INVOICE.accountNumber}</div>
                <div style="margin-bottom: 15px;"><strong>IBAN:</strong> ${BANK_INFO_INVOICE.iban}</div>
                <div style="margin-bottom: 8px; font-weight: 600; color: #333;">Payment Instructions</div>
                <div>Please make a bank transfer to ${BANK_INFO_INVOICE.name} at mentioned account details above. After payment is made, please send a screenshot of the transaction to our WhatsApp number. After due date a late fee fine will be applicable of PKR 100/day.</div>
            </div>
        </div>
    `;

    invoicePreview.innerHTML = invoiceHTML;
    downloadInvoiceBtn.style.display = 'block';
    invoicePreview.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

downloadInvoiceBtn.addEventListener('click', () => {
    generateInvoicePDF();
});

function getHtml2PdfCaptureOptions(domRoot) {
    const cssWidth = 794;
    const cssHeight = Math.max(Math.ceil(domRoot.scrollHeight), 1123);
    return {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: false,
        width: cssWidth,
        height: cssHeight,
        windowWidth: cssWidth,
        windowHeight: cssHeight,
        imageTimeout: 15000,
    };
}

function rasterCanvasToPdfSinglePage(canvas, pdf) {
    const imgData = canvas.toDataURL('image/png');
    const imgWidthMm = 210;
    const pageHeightMm = 297;
    let imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;
    if (imgHeightMm > pageHeightMm) {
        imgHeightMm = pageHeightMm;
    }
    pdf.addImage(imgData, 'PNG', 0, 0, imgWidthMm, imgHeightMm);
}

async function generateInvoicePDF() {
    const invoiceDocument = invoicePreview.querySelector('.invoice-document');

    try {
        showGeneratingMessage('Generating Invoice PDF...');

        const canvas = await html2canvas(
            invoiceDocument,
            getHtml2PdfCaptureOptions(invoiceDocument)
        );

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        rasterCanvasToPdfSinglePage(canvas, pdf);
        const parentName = document.getElementById('parentName').value || 'Parent';
        const invoiceDate = document.getElementById('invoiceDate').value || new Date().toISOString().slice(0, 10);
        pdf.save(`Invoice_${sanitizeFilePart(parentName)}_${invoiceDate}.pdf`);

        showSuccessMessage('Invoice PDF downloaded successfully!');
    } catch (error) {
        console.error('Error generating PDF:', error);
        showErrorMessage('Error generating PDF. Please try again.');
    }
}

const payslipForm = document.getElementById('payslipForm');
const payslipPreview = document.getElementById('payslipPreview');
const downloadPayslipBtn = document.getElementById('downloadPayslip');
const payslipTuitionContainer = document.getElementById('payslipTuitionContainer');
const addPayslipTuitionBtn = document.getElementById('addPayslipTuitionBtn');

payslipForm.addEventListener('submit', (e) => {
    e.preventDefault();
    generatePayslipPreview();
});

function getPayslipTuitionRows() {
    if (!payslipTuitionContainer) return [];
    return Array.from(payslipTuitionContainer.querySelectorAll('[data-payslip-tuition-row]'));
}

function updatePayslipTuitionRemoveButtons() {
    const rows = getPayslipTuitionRows();
    rows.forEach((row, idx) => {
        const btn = row.querySelector('[data-remove-payslip-tuition]');
        if (!btn) return;
        btn.style.display = rows.length > 1 ? 'inline-flex' : 'none';
        btn.disabled = rows.length <= 1;
        btn.setAttribute('aria-label', `Remove tuition row ${idx + 1}`);
    });
}

function createPayslipTuitionRow() {
    const row = document.createElement('div');
    row.className = 'student-row';
    row.setAttribute('data-payslip-tuition-row', '');
    row.innerHTML = `
        <div class="form-group">
            <label>Student name *</label>
            <input type="text" class="payslipTuitionName" required />
        </div>
        <div class="form-group">
            <label>Subjects *</label>
            <input type="text" class="payslipTuitionSubjects" required />
        </div>
        <div class="form-group">
            <label>Charge (PKR) *</label>
            <input type="number" class="payslipTuitionAmount" min="0" step="0.01" required />
        </div>
        <button type="button" class="btn-remove-student" data-remove-payslip-tuition>
            Remove student
        </button>
    `;
    return row;
}

if (addPayslipTuitionBtn && payslipTuitionContainer) {
    addPayslipTuitionBtn.addEventListener('click', () => {
        const row = createPayslipTuitionRow();
        payslipTuitionContainer.appendChild(row);
        updatePayslipTuitionRemoveButtons();
        const nameInput = row.querySelector('.payslipTuitionName');
        if (nameInput) nameInput.focus();
    });
}

if (payslipTuitionContainer) {
    payslipTuitionContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-remove-payslip-tuition]');
        if (!btn) return;
        const row = btn.closest('[data-payslip-tuition-row]');
        if (!row) return;
        row.remove();
        updatePayslipTuitionRemoveButtons();
    });
}

function generatePayslipPreview() {
    const empName = document.getElementById('empName').value;
    const accountTitle = document.getElementById('accountTitle').value;
    const bankAccount = document.getElementById('bankAccount').value;
    const department = document.getElementById('department').value;
    const empType = document.getElementById('empType').value;

    const payStart = document.getElementById('payStart').value;
    const payEnd = document.getElementById('payEnd').value;
    const payDate = document.getElementById('payDate').value;

    const tuitionRows = getPayslipTuitionRows().map((row) => ({
        name: (row.querySelector('.payslipTuitionName')?.value || '').trim(),
        subjects: (row.querySelector('.payslipTuitionSubjects')?.value || '').trim(),
        amount: parseFloat(row.querySelector('.payslipTuitionAmount')?.value) || 0
    }));

    const tuitionEarnings = tuitionRows.reduce((sum, r) => sum + r.amount, 0);
    const overtimeAmount = parseFloat(document.getElementById('overtimeAmount').value) || 0;
    const overtimeDescription = (
        document.getElementById('overtimeDescription')?.value || ''
    ).trim();
    const totalSalary = tuitionEarnings + overtimeAmount;

    const paymentType =
        (document.getElementById('paymentType')?.value || '').trim() || 'Full Salary Payment';
    const paymentDescription =
        (document.getElementById('paymentDescription')?.value || '').trim() || 'Monthly Salaries';

    const tuitionDetailRowsHTML = tuitionRows
        .map(
            (r) => `
                    <div class="payslip-breakdown-item payslip-breakdown-item--student-line">
                        <div class="payslip-breakdown-label sub">• ${escapeHTML(r.name)} (${escapeHTML(r.subjects)})</div>
                        <div class="payslip-breakdown-amount">PKR ${formatPKR(r.amount)}</div>
                    </div>
                `
        )
        .join('');

    const payStartFormatted = formatDate(payStart);
    const payEndFormatted = formatDate(payEnd);
    const payDateFormatted = formatDate(payDate);

    const payslipHTML = `
        <div class="payslip-document">

            <div class="payslip-header">
                <div>
                    <div class="payslip-title">SALARY SLIP</div>
                </div>
                <div class="payslip-logo">
                    <img src="assets/company-logo.png" alt="Tutor On The Way" />
                </div>
            </div>


            <div class="payslip-company-info">
                <div class="payslip-company-name">${COMPANY_INFO.name}</div>
                <div class="payslip-company-detail">${COMPANY_INFO.address}</div>
                <div class="payslip-company-detail">WhatsApp: ${COMPANY_INFO.whatsapp}</div>
                <div class="payslip-company-detail">Email: ${COMPANY_INFO.email}</div>
            </div>


            <div class="payslip-two-cols">
                <div class="payslip-column">
                    <h3>Employee Information</h3>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Name:</span>
                        <span class="payslip-item-value">${empName}</span>
                    </div>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Account Title:</span>
                        <span class="payslip-item-value">${accountTitle}</span>
                    </div>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Bank Account Number:</span>
                        <span class="payslip-item-value">${bankAccount}</span>
                    </div>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Department:</span>
                        <span class="payslip-item-value">${department}</span>
                    </div>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Type:</span>
                        <span class="payslip-item-value">${empType}</span>
                    </div>
                </div>
                <div class="payslip-column">
                    <h3>Pay Period Details</h3>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Pay Period:</span>
                        <span class="payslip-item-value">${payStartFormatted} - ${payEndFormatted}</span>
                    </div>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Pay Date:</span>
                        <span class="payslip-item-value">${payDateFormatted}</span>
                    </div>

                    <h3 class="payslip-payment-heading">Payment Information</h3>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Payment Type:</span>
                        <span class="payslip-item-value">${escapeHTML(paymentType)}</span>
                    </div>
                    <div class="payslip-item">
                        <span class="payslip-item-label">Description:</span>
                        <span class="payslip-item-value">${escapeHTML(paymentDescription)}</span>
                    </div>
                </div>
            </div>


            <div class="payslip-section">
                <div class="payslip-section-title">Salary Breakdown</div>

                <div class="payslip-breakdown">
                    <div class="payslip-breakdown-item">
                        <div class="payslip-breakdown-label">Tuition Earnings:</div>
                        <div class="payslip-breakdown-amount">PKR ${formatPKR(tuitionEarnings)}</div>
                    </div>
                    ${tuitionDetailRowsHTML}
                    ${overtimeAmount > 0 ? `
                        <div class="payslip-breakdown-item payslip-breakdown-item--overtime">
                            <div class="payslip-overtime-one-line">
                                <span class="payslip-breakdown-label">Overtime:</span>${overtimeDescription ? `<span class="payslip-overtime-note"> ${escapeHTML(overtimeDescription).replace(/\s*\n+/g, ' ').trim()}</span>` : ''}
                            </div>
                            <div class="payslip-breakdown-amount">PKR ${formatPKR(overtimeAmount)}</div>
                        </div>
                    ` : ''}
                </div>

                <div class="payslip-total">
                    <div class="payslip-total-label">Gross Salary:</div>
                    <div class="payslip-total-amount">PKR ${formatPKR(totalSalary)}</div>
                </div>
            </div>


            <div class="payslip-footer">
                This is a computer-generated payslip and does not require a signature. For any queries, please contact at info@tutorontheway.com
            </div>
        </div>
    `;

    payslipPreview.innerHTML = payslipHTML;
    downloadPayslipBtn.style.display = 'block';
    payslipPreview.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

downloadPayslipBtn.addEventListener('click', () => {
    generatePayslipPDF();
});

async function generatePayslipPDF() {
    const payslipDocument = payslipPreview.querySelector('.payslip-document');

    try {
        showGeneratingMessage('Generating Payslip PDF...');

        const canvas = await html2canvas(
            payslipDocument,
            getHtml2PdfCaptureOptions(payslipDocument)
        );

        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        rasterCanvasToPdfSinglePage(canvas, pdf);
        const empName = document.getElementById('empName').value;
        const payDate = document.getElementById('payDate').value;
        pdf.save(`Payslip_${empName}_${payDate}.pdf`);

        showSuccessMessage('Payslip PDF downloaded successfully!');
    } catch (error) {
        console.error('Error generating PDF:', error);
        showErrorMessage('Error generating PDF. Please try again.');
    }
}

function formatDate(dateString) {
    if (!dateString) return '';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-PK', options);
}

function showGeneratingMessage(message) {
    removeMessages();
    const msg = document.createElement('div');
    msg.className = 'generating-message';
    msg.textContent = '⏳ ' + message;
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 2000);
}

function showSuccessMessage(message) {
    removeMessages();
    const msg = document.createElement('div');
    msg.className = 'generating-message';
    msg.style.background = '#00C084';
    msg.textContent = '✅ ' + message;
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 3000);
}

function showErrorMessage(message) {
    removeMessages();
    const msg = document.createElement('div');
    msg.className = 'generating-message';
    msg.style.background = '#E74C3C';
    msg.textContent = '❌ ' + message;
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 3000);
}

function removeMessages() {
    const existing = document.querySelector('.generating-message');
    if (existing) existing.remove();
}

function formatPKR(value) {
    const num = Number(value) || 0;
    return num.toLocaleString('en-PK', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function sanitizeFilePart(value) {
    return String(value)
        .trim()
        .replace(/\s+/g, '_')
        .replace(/[^a-zA-Z0-9_-]/g, '');
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', () => {
    updateRemoveButtonsVisibility();
    updatePayslipTuitionRemoveButtons();
});
