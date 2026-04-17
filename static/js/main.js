let allDoctors = [];

function loadDoctors() {
    fetch('/doctors')
        .then(res => res.json())
        .then(doctors => {
            const filter = document.getElementById('doctor-filter');
            doctors.forEach(doctor => {
                const option = document.createElement('option');
                option.value = doctor;
                option.textContent = doctor;
                filter.appendChild(option);
            });
            allDoctors = doctors;
        });
}

function loadPatients(search = '', doctor = '') {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (doctor) params.set('doctor', doctor);
    
    fetch(`/patients?${params}`)
        .then(res => res.json())
        .then(patients => {
            displayPatients(patients);
            document.getElementById('count').textContent = patients.length;
        });
}

function displayPatients(patients) {
    const container = document.getElementById('patients-list');
    container.innerHTML = '';
    
    patients.forEach(patient => {
        const card = document.createElement('div');
        card.className = `patient-card ${patient.age > 60 ? 'age-senior' : 'age-young'}`;
        card.innerHTML = `
            <div class="patient-name">${patient.name}</div>
            <div class="patient-info">
                <span>Age:</span><span>${patient.age} years</span>
                <span>Disease:</span><span>${patient.disease}</span>
                <span>Doctor:</span><span>Dr. ${patient.doctor}</span>
                <span>Date:</span><span>${new Date(patient.visit_date).toLocaleDateString()}</span>
            </div>
            <div class="status-${patient.status?.toLowerCase()}">${patient.status || 'Active'}</div>
            <div class="patient-actions">
                <button onclick="editPatient('${patient._id}')">✏️ Edit</button>
                <button onclick="deletePatient('${patient._id}')" style="background:#dc3545;">🗑️ Delete</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function savePatient() {
    const id = document.getElementById('edit-id').value;
    const patientData = {
        name: document.getElementById('name').value,
        age: parseInt(document.getElementById('age').value),
        disease: document.getElementById('disease').value,
        doctor: document.getElementById('doctor').value,
        status: document.getElementById('status').value,
        visit_date: document.getElementById('visit_date').value || new Date().toISOString().split('T')[0]
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `/patients/${id}` : '/patients';

    fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patientData)
    }).then(() => {
        clearForm();
        loadPatients();
    });
}

function editPatient(id) {
    fetch('/patients')
        .then(res => res.json())
        .then(patients => {
            const patient = patients.find(p => p._id === id);
            if (patient) {
                document.getElementById('edit-id').value = patient._id;
                document.getElementById('name').value = patient.name;
                document.getElementById('age').value = patient.age;
                document.getElementById('disease').value = patient.disease;
                document.getElementById('doctor').value = patient.doctor;
                document.getElementById('status').value = patient.status || 'Admitted';
                document.getElementById('visit_date').value = new Date(patient.visit_date).toISOString().split('T')[0];
            }
        });
}

function deletePatient(id) {
    if (confirm('Delete this patient record?')) {
        fetch(`/patients/${id}`, { method: 'DELETE' })
            .then(() => loadPatients());
    }
}

function clearForm() {
    document.getElementById('edit-id').value = '';
    document.querySelectorAll('#form-section input, #form-section select').forEach(el => el.value = '');
    document.getElementById('age').value = '';
    document.getElementById('status').value = 'Admitted';
}

document.addEventListener('DOMContentLoaded', () => {
    loadDoctors();
    loadPatients();
    
    // Real-time search
    document.getElementById('search-input').addEventListener('input', (e) => {
        loadPatients(e.target.value, document.getElementById('doctor-filter').value);
    });
    
    document.getElementById('doctor-filter').addEventListener('change', (e) => {
        loadPatients(document.getElementById('search-input').value, e.target.value);
    });
});