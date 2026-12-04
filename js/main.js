import { initBackgroundCanvas } from './canvas.js';
import { fetchRepositories } from './api.js';
import { initModal } from './modal.js';

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Initialize background particle canvas
    initBackgroundCanvas();

    // 2. Initialize modal handlers
    const modalController = initModal();

    const gridContainer = document.getElementById('repo-grid');
    const searchInput = document.getElementById('repo-search');
    const apiStatus = document.getElementById('api-status');

    let allRepos = [];

    // 3. Load initial repositories
    try {
        allRepos = await fetchRepositories();
        renderRepos(allRepos);
        apiStatus.textContent = `API Connected (${allRepos.length} repos)`;
    } catch (e) {
        apiStatus.textContent = `API Error (Fallback Active)`;
        gridContainer.innerHTML = `<div class="loading-state"><p>Unable to load repositories. Please check your network connection.</p></div>`;
    }

    // 4. Render repository cards
    function renderRepos(repos) {
        if (!repos || repos.length === 0) {
            gridContainer.innerHTML = `<div class="loading-state"><p>No repositories found matching your query.</p></div>`;
            return;
        }

        gridContainer.innerHTML = repos.map((repo, index) => `
            <div class="repo-card" data-index="${index}">
                <div class="card-header">
                    <div class="creator-trigger" data-owner="${repo.owner.login}" title="View Creator Profile">
                        <img src="${repo.owner.avatar_url}" alt="${repo.owner.login}" class="creator-avatar" />
                        <span class="creator-name">${repo.owner.login}</span>
                    </div>
                    <span class="repo-stars">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        ${repo.stargazers_count.toLocaleString()}
                    </span>
                </div>
                
                <div class="card-body">
                    <h3 class="repo-title-text">${repo.name}</h3>
                    <p class="repo-desc">${repo.description ? (repo.description.length > 110 ? repo.description.substring(0, 110) + '...' : repo.description) : 'No description provided for this repository.'}</p>
                </div>

                <div class="card-footer">
                    <span class="lang-tag">${repo.language || 'Code'}</span>
                    <div class="card-actions">
                        <a href="${repo.html_url}" target="_blank" class="code-btn" title="Inspect source code">Code</a>
                        <button class="download-trigger-btn" data-repo-id="${repo.id}">Download</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Attach event listeners to newly rendered elements
        attachCardListeners(repos);

        // GSAP Batch entrance animation
        if (window.gsap) {
            gsap.from('.repo-card', {
                y: 30,
                opacity: 0,
                duration: 0.6,
                stagger: 0.05,
                ease: 'power2.out',
                clearProps: 'all'
            });
        }
    }

    function attachCardListeners(repos) {
        // Creator avatar click -> opens profile modal
        gridContainer.querySelectorAll('.creator-trigger').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                const owner = el.dataset.owner;
                modalController.openProfileModal(owner);
            });
        });

        // Download button click -> opens OS selection & PowerShell modal
        gridContainer.querySelectorAll('.download-trigger-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const repoId = Number(btn.dataset.repoId);
                const repo = repos.find(r => r.id === repoId);
                if (repo) {
                    modalController.openDownloadModal(repo);
                }
            });
        });
    }

    // 5. Real-time search filtering with debounce
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();

        searchTimeout = setTimeout(async () => {
            if (query === '') {
                renderRepos(allRepos);
            } else {
                gridContainer.innerHTML = `
                    <div class="loading-state">
                        <div class="spinner"></div>
                        <p>Searching GitHub for "${query}"...</p>
                    </div>
                `;
                const filtered = await fetchRepositories(query);
                renderRepos(filtered);
            }
        }, 400);
    });
});
