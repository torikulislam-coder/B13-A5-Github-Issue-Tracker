// --- Elements ---
const loginSection = document.getElementById('login-section');
const mainSection = document.getElementById('main-section');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');

const issuesContainer = document.getElementById('issues-container');
const loader = document.getElementById('loader');
const issueCount = document.getElementById('issue-count');
const tabBtns = document.querySelectorAll('.tab-btn');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

const modal = document.getElementById('issue-modal');
const modalContent = document.getElementById('modal-content');
const closeModal = document.getElementById('close-modal');

let allIssues = [];

// --- Login Logic ---
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin123') {
        loginSection.classList.add('hidden');
        mainSection.classList.remove('hidden');
        fetchIssues();
    } else {
        loginError.classList.remove('hidden');
    }
});

// --- API Calls ---
async function fetchIssues() {
    toggleLoader(true);
    try {
        const res = await fetch('https://phi-lab-server.vercel.app/api/v1/lab/issues');
        const result = await res.json();
        allIssues = Array.isArray(result) ? result : (result.data || []);
        renderIssues(allIssues);
    } catch (error) {
        console.error("Error fetching issues:", error);
    } finally {
        toggleLoader(false);
    }
}

async function searchIssues(query) {
    if (!query) return renderIssues(allIssues);
    toggleLoader(true);
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${query}`);
        const result = await res.json();
        const data = Array.isArray(result) ? result : (result.data || []);
        renderIssues(data);
    } catch (error) {
        console.error("Search error:", error);
    } finally {
        toggleLoader(false);
    }
}

async function fetchSingleIssue(id) {
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
        const result = await res.json();
        const data = result.data || result;
        showModal(data);
    } catch (error) {
        console.error("Error fetching single issue:", error);
    }
}
function renderIssues(data) {
    issuesContainer.innerHTML = '';
    issueCount.textContent = data.length || 0;

    if (data.length === 0) {
        issuesContainer.innerHTML = `
            <div class="col-span-full text-center py-20">
                <i class="fa-solid fa-inbox text-6xl text-gray-600 mb-4"></i>
                <p class="text-xl text-gray-400">No issues found</p>
                <p class="text-sm text-gray-500 mt-2">Try a different search or check back later</p>
            </div>
        `;
        return;
    }

    data.forEach((issue, index) => {
        const isClosed = issue.status?.toLowerCase() === 'closed';
        const borderClass = isClosed ? 'border-t-[#a855f7]' : 'border-t-[#10b981]';
        const statusIcon = isClosed ? '<i class="fa-solid fa-circle-check text-purple-400 shadow-purple-500/50 drop-shadow-md"></i>' : '<i class="fa-regular fa-circle-dot text-emerald-400 shadow-emerald-500/50 drop-shadow-md"></i>';

        const card = document.createElement('div');
        card.className = `glass-panel p-4 md:p-5 rounded-xl cursor-pointer hover:-translate-y-1 hover:shadow-2xl hover:bg-white/10 transition-all duration-300 border-t-4 ${borderClass}`;
        card.style.setProperty('--index', index + 1);
        card.onclick = () => fetchSingleIssue(issue.id);

        const shortDesc = issue.description ? issue.description.substring(0, 50) + '...' : 'No description';
        const labelText = Array.isArray(issue.labels) ? (issue.labels[0] || 'None') : (issue.label || 'None');

        card.innerHTML = `
            <div class="flex justify-between items-start mb-3">
                <h3 class="font-semibold text-white text-sm md:text-base leading-tight">${issue.title}</h3>
                <span class="text-sm ml-2">${statusIcon}</span>
            </div>
            <p class="text-xs text-gray-400 mb-4 line-clamp-2">${shortDesc}</p>
            
            <div class="space-y-2 text-xs text-gray-300">
                <div class="flex items-center gap-2"><i class="fa-regular fa-user text-gray-500 w-3"></i> <span>${issue.author}</span></div>
                <div class="flex items-center gap-2"><i class="fa-solid fa-bolt text-gray-500 w-3"></i> <span>${issue.priority || 'N/A'}</span></div>
                <div class="flex items-center gap-2">
                    <i class="fa-solid fa-tag text-gray-500 w-3"></i> 
                    <span class="bg-white/10 border border-white/5 px-2 py-0.5 rounded text-[10px] text-emerald-200">${labelText}</span>
                </div>
            </div>
            <div class="mt-4 pt-3 border-t border-white/10 text-[10px] text-gray-500 flex items-center justify-between">
                <span>Created At</span>
                <span>${new Date(issue.createdAt).toLocaleDateString()}</span>
            </div>
        `;
        issuesContainer.appendChild(card);
    });
}

// --- Tabs & Filters ---
tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        tabBtns.forEach(b => {
            b.classList.remove('tab-active', 'text-white');
            b.classList.add('text-gray-400');
        });
        e.target.classList.remove('text-gray-400');
        e.target.classList.add('tab-active', 'text-white');

        const tab = e.target.getAttribute('data-tab');
        if (tab === 'all') {
            renderIssues(allIssues);
        } else {
            const filtered = allIssues.filter(item => item.status?.toLowerCase() === tab);
            renderIssues(filtered);
        }
    });
});

// --- Search Event Listeners ---
searchBtn.addEventListener('click', () => searchIssues(searchInput.value));
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchIssues(searchInput.value);
});

// --- Modal Logic ---
function showModal(issue) {
    const labelsHTML = Array.isArray(issue.labels) 
        ? issue.labels.map(label => `<span class="inline-block bg-white/10 border border-white/5 px-2 py-1 rounded text-xs text-emerald-200 mr-2">${label}</span>`).join('')
        : `<span class="inline-block bg-white/10 border border-white/5 px-2 py-1 rounded text-xs text-emerald-200">${issue.label || 'None'}</span>`;

    modalContent.innerHTML = `
        <h2 class="text-2xl font-bold mb-3 text-white">${issue.title}</h2>
        <p class="text-sm text-gray-300 mb-6 leading-relaxed">${issue.description}</p>
        
        <div class="grid grid-cols-2 gap-4 text-sm mb-6 bg-black/20 p-4 rounded-xl border border-white/5">
            <div><span class="block text-gray-500 text-xs mb-1">Author</span> <span class="font-medium text-emerald-100">${issue.author}</span></div>
            <div><span class="block text-gray-500 text-xs mb-1">Status</span> <span class="font-medium text-emerald-100 uppercase">${issue.status}</span></div>
            <div><span class="block text-gray-500 text-xs mb-1">Priority</span> <span class="font-medium text-emerald-100">${issue.priority}</span></div>
            <div><span class="block text-gray-500 text-xs mb-1">Assignee</span> <span class="font-medium text-emerald-100">${issue.assignee || 'Unassigned'}</span></div>
        </div>
        <div class="mb-4">
            <span class="block text-gray-500 text-xs mb-2">Labels</span>
            <div class="flex flex-wrap gap-2">${labelsHTML}</div>
        </div>
        <div class="text-xs text-gray-500 flex items-center gap-2 pt-4 border-t border-white/10">
            <i class="fa-regular fa-clock"></i> ${new Date(issue.createdAt).toLocaleString()}
        </div>
    `;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

closeModal.addEventListener('click', () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
});

// --- Helpers ---
function toggleLoader(show) {
    if (show) {
        loader.classList.remove('hidden');
        loader.classList.add('flex');
        issuesContainer.innerHTML = '';
    } else {
        loader.classList.add('hidden');
        loader.classList.remove('flex');
    }
};