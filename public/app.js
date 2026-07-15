// API Base URL
const API_URL = '/api/tasks';

// State
let tasks = [];
let editingTaskId = null;
let currentFilter = 'all';
let currentSearch = '';
let currentSort = 'created_at';

// DOM Elements
const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const filterStatus = document.getElementById('filterStatus');
const taskCount = document.getElementById('taskCount');
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const cancelBtn = document.getElementById('cancelBtn');
const formBtnText = document.getElementById('formBtnText');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const sortBy = document.getElementById('sortBy');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    taskForm.addEventListener('submit', handleTaskSubmit);
    filterStatus.addEventListener('change', handleFilterChange);
    editForm.addEventListener('submit', handleEditSubmit);
    cancelBtn.addEventListener('click', cancelEdit);
    searchBtn.addEventListener('click', handleSearch);
    clearSearchBtn.addEventListener('click', handleClearSearch);
    sortBy.addEventListener('change', handleSortChange);
    
    // Search on Enter key
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // Close modal when clicking X or outside
    document.querySelector('.close').addEventListener('click', closeEditModal);
    window.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeEditModal();
        }
    });
}

// Load Tasks from API with search and sort
async function loadTasks() {
    try {
        let url = API_URL;
        const params = new URLSearchParams();
        
        if (currentSearch) {
            params.append('search', currentSearch);
        }
        
        if (currentSort === 'due_date_asc') {
            params.append('sort', 'due_date');
            params.append('order', 'asc');
        } else if (currentSort === 'due_date_desc') {
            params.append('sort', 'due_date');
            params.append('order', 'desc');
        }
        
        if (params.toString()) {
            url += '?' + params.toString();
        }
        
        const response = await fetch(url);
        const data = await response.json();
        
        if (data.success) {
            tasks = data.data;
            renderTasks();
        }
    } catch (error) {
        showError('Gagal memuat tasks: ' + error.message);
    }
}

// Handle Search
function handleSearch() {
    currentSearch = searchInput.value.trim();
    if (currentSearch) {
        clearSearchBtn.style.display = 'inline-block';
    }
    loadTasks();
}

// Handle Clear Search
function handleClearSearch() {
    currentSearch = '';
    searchInput.value = '';
    clearSearchBtn.style.display = 'none';
    loadTasks();
}

// Handle Sort Change
function handleSortChange(e) {
    currentSort = e.target.value;
    loadTasks();
}

// Render Tasks
function renderTasks() {
    const filteredTasks = currentFilter === 'all' 
        ? tasks 
        : tasks.filter(task => task.status === currentFilter);
    
    // Update count
    taskCount.textContent = `${filteredTasks.length} task${filteredTasks.length !== 1 ? 's' : ''}`;
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = `
            <div class="empty-state">
                <h3>Tidak ada task</h3>
                <p>${currentFilter === 'all' ? 'Tambahkan task baru untuk memulai!' : 'Tidak ada task dengan status ini'}</p>
            </div>
        `;
        return;
    }
    
    taskList.innerHTML = filteredTasks.map(task => createTaskCard(task)).join('');
}

// Create Task Card HTML
function createTaskCard(task) {
    const statusClass = task.status.replace('-', '');
    const statusLabel = {
        'todo': 'Todo',
        'in-progress': 'In Progress',
        'done': 'Done'
    }[task.status];
    
    const dueDate = task.due_date ? new Date(task.due_date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    }) : '';
    
    const createdDate = new Date(task.created_at).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    
    return `
        <div class="task-card status-${task.status}">
            <div class="task-header">
                <div>
                    <h3 class="task-title">${escapeHtml(task.title)}</h3>
                    ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
                </div>
                <span class="status-badge ${statusClass}">${statusLabel}</span>
            </div>
            
            <div class="task-meta">
                <div class="task-date">
                    <span>📅 Dibuat: ${createdDate}</span>
                    ${dueDate ? `<span style="margin-left: 15px;">⏰ Deadline: ${dueDate}</span>` : ''}
                </div>
            </div>
            
            <div class="task-actions">
                <button class="btn btn-edit" onclick="editTask(${task.id})">✏️ Edit</button>
                <button class="btn btn-delete" onclick="deleteTask(${task.id})">🗑️ Hapus</button>
            </div>
        </div>
    `;
}

// Handle Task Form Submit
async function handleTaskSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(taskForm);
    const taskData = {
        title: formData.get('title'),
        description: formData.get('description') || undefined,
        status: formData.get('status'),
        due_date: formData.get('due_date') || undefined
    };
    
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Gagal menambahkan task');
        }
        
        // Reset form and reload
        taskForm.reset();
        await loadTasks();
        showSuccess('Task berhasil ditambahkan!');
    } catch (error) {
        showError(error.message);
    }
}

// Edit Task
function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    // Fill form
    document.getElementById('editId').value = task.id;
    document.getElementById('editTitle').value = task.title;
    document.getElementById('editDescription').value = task.description || '';
    document.getElementById('editStatus').value = task.status;
    document.getElementById('editDueDate').value = task.due_date || '';
    
    // Show modal
    editModal.style.display = 'block';
}

// Handle Edit Form Submit
async function handleEditSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const taskData = {
        title: document.getElementById('editTitle').value,
        description: document.getElementById('editDescription').value || undefined,
        status: document.getElementById('editStatus').value,
        due_date: document.getElementById('editDueDate').value || undefined
    };
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(taskData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Gagal mengupdate task');
        }
        
        closeEditModal();
        await loadTasks();
        showSuccess('Task berhasil diupdate!');
    } catch (error) {
        showError(error.message);
    }
}

// Close Edit Modal
function closeEditModal() {
    editModal.style.display = 'none';
    editForm.reset();
}

// Delete Task
async function deleteTask(id) {
    if (!confirm('Yakin ingin menghapus task ini?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Gagal menghapus task');
        }
        
        await loadTasks();
        showSuccess('Task berhasil dihapus!');
    } catch (error) {
        showError(error.message);
    }
}

// Handle Filter Change
function handleFilterChange(e) {
    currentFilter = e.target.value;
    renderTasks();
}

// Cancel Edit
function cancelEdit() {
    editingTaskId = null;
    taskForm.reset();
    formBtnText.textContent = 'Tambah Task';
    cancelBtn.style.display = 'none';
}

// Utility Functions
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text ? text.replace(/[&<>"']/g, m => map[m]) : '';
}

function showSuccess(message) {
    // Simple alert for now - could be replaced with toast notification
    alert('✅ ' + message);
}

function showError(message) {
    // Simple alert for now - could be replaced with toast notification
    alert('❌ ' + message);
}
