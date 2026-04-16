// 1. Integrasi Axios: Konfigurasi baseURL dan Headers
const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api', 
    headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    }
});

const containerList = document.getElementById('containerList');
const totalWeightEl = document.getElementById('totalWeight');
const containerForm = document.getElementById('containerForm');

async function fetchContainers() {
    try {
        const response = await api.get('/containers');
        renderData(response.data);
    } catch (error) {
        console.error("Gagal memuat data:", error);
    }
}

function renderData(containers) {
    containerList.innerHTML = '';
    let totalWeight = 0; 

    containers.forEach(item => {
        totalWeight += parseFloat(item.weight_kg); 
        
        const card = `
            <div class="col-md-4 mb-4">
                <div class="card h-100 shadow-sm border-${item.status === 'Active' ? 'success' : 'secondary'}">
                    <div class="card-body">
                        <h5 class="card-title">${item.container_id}</h5>
                        <h6 class="card-subtitle mb-2 text-muted">${item.waste_type}</h6>
                        <p class="card-text">Berat: <strong>${item.weight_kg} kg</strong></p>
                        <p class="badge ${item.status === 'Active' ? 'bg-success' : 'bg-secondary'}">${item.status}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between bg-white border-top-0 pb-3">
                        <button onclick="archiveItem('${item.container_id}')" class="btn btn-sm btn-outline-warning" 
                            ${item.status === 'Archived' ? 'disabled' : ''}>Archive</button>
                        <button onclick="deleteItem('${item.container_id}')" class="btn btn-sm btn-outline-danger">Hapus</button>
                    </div>
                </div>
            </div>
        `;
        containerList.innerHTML += card;
    });

    totalWeightEl.innerText = totalWeight; 
}

containerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    document.getElementById('error-container_id').innerText = '';
    document.getElementById('error-weight_kg').innerText = '';

    const payload = {
        container_id: document.getElementById('cid').value,
        waste_type: document.getElementById('type').value,
        weight_kg: document.getElementById('weight').value,
        status: 'Active'
    };

    try {
        await api.post('/containers', payload);
        alert("Kontainer berhasil disimpan!");
        containerForm.reset();
        fetchContainers();
    } catch (error) {
        if (error.response && error.response.status === 422) {
            const errors = error.response.data.errors;
            if (errors.container_id) document.getElementById('error-container_id').innerText = errors.container_id[0];
            if (errors.weight_kg) document.getElementById('error-weight_kg').innerText = errors.weight_kg[0];
        }
    }
});

async function archiveItem(id) {
    try {
        await api.patch(`/containers/${id}/archive`); 
        fetchContainers();
    } catch (error) {
        alert("Gagal mengarsipkan kontainer.");
    }
}

async function deleteItem(id) {
    if (confirm("Apakah Anda yakin ingin menghapus data ini?")) {
        try {
            await api.delete(`/containers/${id}`);
            fetchContainers();
        } catch (error) {
            alert("Gagal menghapus data.");
        }
    }
}

fetchContainers();