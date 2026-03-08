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

const modal = document.getElementById('issue-modal');
const modalContent = document.getElementById('modal-content');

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

// --- Helper Functions for Badges & Styles ---
function getPriorityStyle(priority, isModal = false) {
    const p = (priority || '').toLowerCase();
    if (p === 'high') {
        return isModal 
            ? `<span class="bg-[#ef4444] text-white px-4 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase">HIGH</span>`
            : `<span class="bg-red-50 text-red-500 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-red-100 uppercase">HIGH</span>`;
    } else if (p === 'medium') {
        return `<span class="bg-yellow-50 text-yellow-600 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-yellow-100 uppercase">MEDIUM</span>`;
    } else {
        return `<span class="bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-gray-200 uppercase">LOW</span>`;
    }
}

function getLabelHTML(labelStr) {
    if (!labelStr) return '';
    const l = labelStr.toLowerCase();
    
    if (l.includes('bug')) {
        return `<span class="inline-flex items-center gap-1 border border-red-200 bg-red-50 text-red-500 px-2 py-0.5 rounded-full text-[10px] font-medium mr-1 uppercase"><i class="fa-solid fa-bug"></i> BUG</span>`;
    } else if (l.includes('help')) {
        return `<span class="inline-flex items-center gap-1 border border-yellow-200 bg-yellow-50 text-yellow-600 px-2 py-0.5 rounded-full text-[10px] font-medium mr-1 uppercase"><i class="fa-solid fa-life-ring"></i> HELP WANTED</span>`;
    } else if (l.includes('enhancement')) {
        return `<span class="inline-flex items-center gap-1 border border-green-200 bg-green-50 text-green-600 px-2 py-0.5 rounded-full text-[10px] font-medium mr-1 uppercase"><i class="fa-solid fa-wand-magic-sparkles"></i> ENHANCEMENT</span>`;
    }
    return `<span class="inline-flex items-center border border-gray-200 bg-gray-50 text-gray-600 px-2 py-0.5 rounded-full text-[10px] font-medium mr-1 uppercase">${labelStr}</span>`;
}

// --- Rendering Logic ---
function renderIssues(data) {
    issuesContainer.innerHTML = '';
    issueCount.textContent = data.length || 0;

    data.forEach(issue => {
        const isClosed = issue.status?.toLowerCase() === 'closed';
        const topBorderClass = isClosed ? 'border-t-[#a855f7]' : 'border-t-[#22c55e]'; // Purple or Green Top Border
        const statusIcon = isClosed 
            ? '<i class="fa-regular fa-circle-check text-purple-500 text-sm"></i>' 
            : '<i class="fa-regular fa-circle-dot text-green-500 text-sm"></i>';

        // Format labels
        let labelsHTML = '';
        if (Array.isArray(issue.labels)) {
            labelsHTML = issue.labels.map(l => getLabelHTML(l)).join('');
        } else if (issue.label) {
            labelsHTML = getLabelHTML(issue.label);
        }

        const card = document.createElement('div');
        card.className = `bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md cursor-pointer transition-shadow border-t-[3px] ${topBorderClass} flex flex-col`;
        card.onclick = () => fetchSingleIssue(issue.id);

        const shortDesc = issue.description ? issue.description.substring(0, 65) + '...' : 'No description provided...';

        card.innerHTML = `
            <div class="flex justify-between items-center mb-2">
                ${statusIcon}
                ${getPriorityStyle(issue.priority)}
            </div>
            <h3 class="font-bold text-gray-900 text-[13px] mb-2 leading-tight">${issue.title}</h3>
            <p class="text-[12px] text-gray-500 mb-3 flex-grow">${shortDesc}</p>
            
            <div class="mb-4 flex flex-wrap gap-1">
                ${labelsHTML}
            </div>

            <div class="border-t border-gray-100 pt-3 text-[11px] text-gray-400">
                #${issue.id || 1} by ${issue.author || 'john_doe'} <br>
                ${new Date(issue.createdAt || Date.now()).toLocaleDateString('en-US')}
            </div>
        `;
        issuesContainer.appendChild(card);
    });
}

// --- Tabs & Filters ---
tabBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        // Reset all tabs
        tabBtns.forEach(b => {
            b.classList.remove('tab-active');
            b.classList.add('tab-inactive');
        });
        
        // Set clicked tab as active
        e.target.classList.remove('tab-inactive');
        e.target.classList.add('tab-active');

        // Filter functionality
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
searchInput.addEventListener('input', (e) => {
    // Implement live search on typing for better user experience
    searchIssues(e.target.value);
});

// --- Modal Logic ---
function showModal(issue) {
    const isClosed = issue.status?.toLowerCase() === 'closed';
    const statusBadge = isClosed 
        ? `<span class="bg-purple-500 text-white px-3 py-1 rounded-full text-xs font-semibold">Closed</span>`
        : `<span class="bg-[#00a67e] text-white px-3 py-1 rounded-full text-xs font-semibold">Opened</span>`;

    // Extract Labels for Modal
    let labelsHTML = '';
    if (Array.isArray(issue.labels)) {
        labelsHTML = issue.labels.map(l => getLabelHTML(l)).join('');
    } else if (issue.label) {
        labelsHTML = getLabelHTML(issue.label);
    }

    const dateStr = new Date(issue.createdAt || Date.now()).toLocaleDateString('en-GB'); // formatted like 22/02/2026

    modalContent.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-900 mb-4">${issue.title}</h2>
        
        <div class="flex flex-wrap items-center gap-2 text-[13px] text-gray-500 mb-5">
            ${statusBadge}
            <span>• Opened by ${issue.author || 'Fahim Ahmed'} • ${dateStr}</span>
        </div>

        <div class="flex gap-2 mb-6">
            ${labelsHTML}
        </div>

        <p class="text-[15px] text-gray-600 mb-8 leading-relaxed">
            ${issue.description}
        </p>
        
        <div class="bg-[#f8fafc] rounded-lg p-5 flex gap-12 mb-6">
            <div>
                <span class="block text-gray-500 text-sm mb-1">Assignee:</span>
                <span class="font-bold text-gray-900">${issue.assignee || issue.author || 'Unassigned'}</span>
            </div>
            <div>
                <span class="block text-gray-500 text-sm mb-1.5">Priority:</span>
                ${getPriorityStyle(issue.priority, true)}
            </div>
        </div>

        <div class="flex justify-end">
            <button id="close-modal-btn" class="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-md font-semibold text-sm transition-colors">
                Close
            </button>
        </div>
    `;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    // Attach event listener to the newly created button
    document.getElementById('close-modal-btn').addEventListener('click', () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    });
}

// Close modal when clicking outside of it
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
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
}