// DATA STORAGE
let members = JSON.parse(localStorage.getItem('coopMembers')) || [];
let selectedMemberId = null;

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    loadMembers();
    updateReports();
});

// TAB MANAGEMENT
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Mark button as active
    event.target.classList.add('active');
    
    if (tabName === 'list') {
        displayMembers();
    } else if (tabName === 'reports') {
        updateReports();
    }
}

// MEMBER MANAGEMENT
function addMember(event) {
    event.preventDefault();
    
    const member = {
        id: Date.now(),
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        adhesionDate: document.getElementById('adhesionDate').value,
        numPlots: parseInt(document.getElementById('numPlots').value),
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        profession: document.getElementById('profession').value,
        nationality: document.getElementById('nationality').value,
        idNumber: document.getElementById('idNumber').value,
        address: document.getElementById('address').value,
        birthDate: document.getElementById('birthDate').value,
        birthPlace: document.getElementById('birthPlace').value,
        payments: [],
        totalPaid: 0,
        createdAt: new Date().toISOString()
    };
    
    members.push(member);
    saveMembers();
    
    document.getElementById('memberForm').reset();
    alert(`✅ Membre ${member.firstName} ${member.lastName} ajouté avec succès!`);
    updateReports();
}

// SEARCH FUNCTIONALITY
function searchMember() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const resultsDiv = document.getElementById('searchResults');
    
    if (!searchTerm) {
        resultsDiv.innerHTML = '';
        return;
    }
    
    const results = members.filter(m => 
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm)
    );
    
    if (results.length === 0) {
        resultsDiv.innerHTML = '<p class="text-muted">Aucun membre trouvé</p>';
        return;
    }
    
    resultsDiv.innerHTML = results.map(member => `
        <div class="result-item" onclick="selectMember(${member.id})">
            <strong>${member.firstName} ${member.lastName}</strong>
            <small>
                Parcelles: ${member.numPlots} | 
                Versé: ${formatCurrency(member.totalPaid)} | 
                Reste: ${formatCurrency(calculateRemaining(member))}
            </small>
        </div>
    `).join('');
}

function selectMember(memberId) {
    const member = members.find(m => m.id === memberId);
    if (member) {
        selectedMemberId = memberId;
        displayMemberDetails(member);
    }
}

function displayMemberDetails(member) {
    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'member-details mt-20';
    detailsDiv.innerHTML = `
        <div style="background: #f9f9f9; padding: 20px; border-radius: 5px;">
            <h3>${member.firstName} ${member.lastName}</h3>
            <p><strong>Adhésion:</strong> ${formatDate(member.adhesionDate)}</p>
            <p><strong>Parcelles:</strong> ${member.numPlots}</p>
            <p><strong>Contact:</strong> ${member.phone || '-'}</p>
            <p><strong>Adresse:</strong> ${member.address || '-'}</p>
            <p><strong>Total Versé:</strong> <span class="success">${formatCurrency(member.totalPaid)}</span></p>
            <p><strong>Reste à Verser:</strong> <span class="error">${formatCurrency(calculateRemaining(member))}</span></p>
            <button class="btn-primary mt-20" onclick="generateDischarge(${member.id})">
                📄 Générer Décharge
            </button>
        </div>
    `;
    
    const searchDiv = document.getElementById('searchResults');
    const existingDetails = searchDiv.nextElementSibling;
    if (existingDetails) existingDetails.remove();
    searchDiv.parentNode.insertBefore(detailsDiv, searchDiv.nextSibling);
}

// PAYMENT MANAGEMENT
function searchForPayment() {
    const searchTerm = document.getElementById('paymentSearch').value.toLowerCase();
    const resultsDiv = document.getElementById('paymentResults');
    
    if (!searchTerm) {
        resultsDiv.innerHTML = '';
        document.getElementById('paymentForm').style.display = 'none';
        return;
    }
    
    const results = members.filter(m => 
        `${m.firstName} ${m.lastName}`.toLowerCase().includes(searchTerm)
    );
    
    resultsDiv.innerHTML = results.map(member => `
        <div class="member-card" onclick="selectPaymentMember(${member.id})">
            <strong>${member.firstName} ${member.lastName}</strong>
            <small>Parcelles: ${member.numPlots} | Versé: ${formatCurrency(member.totalPaid)}</small>
        </div>
    `).join('');
}

function selectPaymentMember(memberId) {
    selectedMemberId = memberId;
    const member = members.find(m => m.id === memberId);
    
    document.getElementById('memberInfo').innerHTML = `
        <strong>${member.firstName} ${member.lastName}</strong>
        <p>Parcelles: ${member.numPlots}</p>
        <p>Total versé: <strong>${formatCurrency(member.totalPaid)}</strong></p>
        <p>Reste à verser: <strong>${formatCurrency(calculateRemaining(member))}</strong></p>
    `;
    
    document.getElementById('paymentForm').style.display = 'block';
    document.getElementById('paymentDate').valueAsDate = new Date();
}

function savePayment() {
    if (selectedMemberId === null) return;
    
    const member = members.find(m => m.id === selectedMemberId);
    const amount = parseFloat(document.getElementById('paymentAmount').value);
    const date = document.getElementById('paymentDate').value;
    const notes = document.getElementById('paymentNotes').value;
    
    if (!amount || amount <= 0) {
        alert('⚠️ Veuillez entrer un montant valide');
        return;
    }
    
    member.payments.push({
        amount: amount,
        date: date,
        notes: notes,
        timestamp: new Date().toISOString()
    });
    
    member.totalPaid += amount;
    saveMembers();
    
    document.getElementById('paymentAmount').value = '';
    document.getElementById('paymentNotes').value = '';
    
    alert(`✅ Versement de ${formatCurrency(amount)} enregistré pour ${member.firstName}`);
    updateReports();
}

// MEMBER LIST DISPLAY
function displayMembers() {
    const listDiv = document.getElementById('membersList');
    
    if (members.length === 0) {
        listDiv.innerHTML = '<p class="text-muted text-center">Aucun membre enregistré</p>';
        return;
    }
    
    listDiv.innerHTML = members.map(member => `
        <div class="member-full-card">
            <div class="member-header">
                <span class="member-name">${member.firstName} ${member.lastName}</span>
                <span style="color: #999;">#${member.id}</span>
            </div>
            
            <div class="member-stats">
                <div class="stat-box">
                    <small>Parcelles</small>
                    <strong>${member.numPlots}</strong>
                </div>
                <div class="stat-box">
                    <small>Versé</small>
                    <strong class="success">${formatCurrency(member.totalPaid)}</strong>
                </div>
                <div class="stat-box">
                    <small>Reste</small>
                    <strong class="error">${formatCurrency(calculateRemaining(member))}</strong>
                </div>
                <div class="stat-box">
                    <small>Versements</small>
                    <strong>${member.payments.length}</strong>
                </div>
            </div>
            
            <div style="background: #f5f5f5; padding: 10px; border-radius: 5px; font-size: 0.9em;">
                <p><strong>Adhésion:</strong> ${formatDate(member.adhesionDate)}</p>
                <p><strong>Contact:</strong> ${member.phone || '-'} | ${member.email || '-'}</p>
                <p><strong>Adresse:</strong> ${member.address || '-'}</p>
            </div>
            
            <div class="member-actions">
                <button class="btn-small" onclick="viewPaymentHistory(${member.id})">📋 Historique</button>
                <button class="btn-small" onclick="generateDischarge(${member.id})">📄 Décharge</button>
                <button class="btn-small" onclick="editMember(${member.id})">✏️ Modifier</button>
                <button class="btn-small" onclick="deleteMember(${member.id})" style="background: #e74c3c;">🗑️ Supprimer</button>
            </div>
        </div>
    `).join('');
}

function filterMembers() {
    const filterTerm = document.getElementById('filterSearch').value.toLowerCase();
    const cards = document.querySelectorAll('.member-full-card');
    
    cards.forEach(card => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(filterTerm) ? 'block' : 'none';
    });
}

function viewPaymentHistory(memberId) {
    const member = members.find(m => m.id === memberId);
    if (!member.payments.length) {
        alert('Aucun versement pour ce membre');
        return;
    }
    
    const history = member.payments.map((p, i) => 
        `${i + 1}. ${formatDate(p.date)} - ${formatCurrency(p.amount)} ${p.notes ? `(${p.notes})` : ''}`
    ).join('\n');
    
    alert(`Historique - ${member.firstName} ${member.lastName}:\n\n${history}`);
}

function deleteMember(memberId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce membre?')) return;
    
    members = members.filter(m => m.id !== memberId);
    saveMembers();
    displayMembers();
    updateReports();
    alert('✅ Membre supprimé');
}

// DISCHARGE GENERATION
function generateDischarge(memberId) {
    const member = members.find(m => m.id === memberId);
    
    const dischargeContent = `
╔════════════════════════════════════════════════════════╗
║           DÉCHARGE DE VERSEMENT                       ║
║         Coopérative Immobilière SDH                  ║
╚════════════════════════════════════════════════════════╝

Date: ${new Date().toLocaleDateString('fr-FR')}

DESTINATAIRE:
┌─────────────────────────────────────────────────────┐
│ Nom et Prénom: ${member.firstName} ${member.lastName}
│ Nombre de Parcelles: ${member.numPlots}
│ Date d'Adhésion: ${formatDate(member.adhesionDate)}
│ Contact: ${member.phone || 'N/A'}
│ Email: ${member.email || 'N/A'}
└─────────────────────────────────────────────────────┘

ÉTAT FINANCIER:
┌─────────────────────────────────────────────────────┐
│ Total Versé: ${formatCurrency(member.totalPaid)}
│ Montant qui Reste: ${formatCurrency(calculateRemaining(member))}
│ Prix Total des Parcelles: ${formatCurrency(calculateTotalPrice(member))}
│ Nombre de Versements: ${member.payments.length}
└─────────────────────────────────────────────────────┘

DÉTAIL DES VERSEMENTS:
${member.payments.map((p, i) => 
    `${i + 1}. ${formatDate(p.date)}: ${formatCurrency(p.amount)}${p.notes ? ` (${p.notes})` : ''}`
).join('\n')}

OBSERVATIONS:
${member.payments.length > 0 ? '✅ Versements régulièrement effectués' : '⚠️ Aucun versement enregistré'}

Certifié conforme aux registres de la Coopérative.

═══════════════════════════════════════════════════════
Signature: ___________________     Date: _______________
    `;
    
    downloadDischarge(dischargeContent, member);
    shareViaWhatsApp(member);
}

function downloadDischarge(content, member) {
    const element = document.createElement('a');
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `DECHARGE_${member.firstName}_${member.lastName}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    alert('✅ Décharge téléchargée');
}

function shareViaWhatsApp(member) {
    if (!confirm('Voulez-vous partager la décharge via WhatsApp?')) return;
    
    const message = `Bonjour ${member.firstName},\n\nVotre décharge de versement pour la Coopérative immobilière a été généré.\n\nMontant versé: ${formatCurrency(member.totalPaid)}\nReste à verser: ${formatCurrency(calculateRemaining(member))}\n\nBien cordialement.`;
    
    if (member.phone) {
        const whatsappUrl = `https://wa.me/${member.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
    } else {
        alert('⚠️ Numéro de téléphone non disponible');
    }
}

// REPORTS & STATISTICS
function updateReports() {
    const totalMembers = members.length;
    const totalPaid = members.reduce((sum, m) => sum + m.totalPaid, 0);
    const totalRemaining = members.reduce((sum, m) => sum + calculateRemaining(m), 0);
    const totalPlots = members.reduce((sum, m) => sum + m.numPlots, 0);
    
    document.getElementById('totalMembers').textContent = totalMembers;
    document.getElementById('totalPaid').textContent = formatCurrency(totalPaid);
    document.getElementById('totalRemaining').textContent = formatCurrency(totalRemaining);
    document.getElementById('totalPlots').textContent = totalPlots;
}

function generatePDF() {
    const reportData = members.map(m => ({
        Nom: `${m.firstName} ${m.lastName}`,
        Parcelles: m.numPlots,
        'Versé': formatCurrency(m.totalPaid),
        'Reste': formatCurrency(calculateRemaining(m)),
        'Adhésion': formatDate(m.adhesionDate)
    }));
    
    console.log('Rapport PDF généré:', reportData);
    alert('📥 Rapport PDF généré - Vérifiez la console');
}

function exportExcel() {
    let csvContent = 'Nom,Prénom,Parcelles,Versé,Reste,Date Adhésion,Téléphone\n';
    
    members.forEach(m => {
        csvContent += `${m.lastName},${m.firstName},${m.numPlots},${m.totalPaid},${calculateRemaining(m)},${m.adhesionDate},${m.phone}\n`;
    });
    
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csvContent));
    element.setAttribute('download', `Rapport_Cooperative_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    alert('📊 Fichier Excel exporté');
}

// UTILITY FUNCTIONS
function calculateRemaining(member) {
    const totalPrice = calculateTotalPrice(member);
    return Math.max(0, totalPrice - member.totalPaid);
}

function calculateTotalPrice(member) {
    const pricePerPlot = 610000;
    return member.numPlots * pricePerPlot;
}

function formatCurrency(value) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XOF'
    }).format(value);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('fr-FR');
}

function saveMembers() {
    localStorage.setItem('coopMembers', JSON.stringify(members));
}

function loadMembers() {
    members = JSON.parse(localStorage.getItem('coopMembers')) || [];
}

function editMember(memberId) {
    alert('⚠️ Fonctionnalité de modification en développement');
}
