import { initBackgroundCanvas } from './canvas.js';
import { fetchRepositories } from './api.js';
import { initModal } from './modal.js';

document.addEventListener('DOMContentLoaded', async () => {
    initBackgroundCanvas();
    const modalController = initModal();

    const gridContainer = document.getElementById('repo-grid');
    const searchInput = document.getElementById('repo-search');
    const apiStatus = document.getElementById('api-status');
    const repoCounter = document.getElementById('repo-counter');
    const statRepos = document.getElementById('stat-repos');
    const filterPills = document.querySelectorAll('.filter-pill');

    let allRepos = [];

    async function loadAndRender(query = 'stars:>10000') {
        gridContainer.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Querying GitHub Public Registry...</p>
            </div>
        `;

        try {
            allRepos = await fetchRepositories(query);
            renderRepos(allRepos);
            apiStatus.textContent = `GitHub API Live (${allRepos.length})`;
            repoCounter.textContent = `Showing ${allRepos.length} verified repositories`;
            statRepos.textContent = `${allRepos.length * 15}+`;
        } catch (e) {
            apiStatus.textContent = `API Error (Fallback Active)`;
            gridContainer.innerHTML = `<div class="loading-state"><p>Unable to load repositories. Please check network connection.</p></div>`;
        }
    }

    function renderRepos(repos) {
        if (!repos || repos.length === 0) {
            gridContainer.innerHTML = `<div class="loading-state"><p>No public repositories found matching your parameters.</p></div>`;
            return;
        }

        gridContainer.innerHTML = repos.map((repo, index) => `
            <div class="repo-card" data-index="${index}">
                <div class="card-header">
                    <div class="creator-trigger" data-owner="${repo.owner.login}" title="View Creator Profile">
                        <img src="${repo.owner.avatar_url}" alt="${repo.owner.login}" class="creator-avatar" />
                        <span class="creator-name">${repo.owner.login}</span>
                    </div>
                    <span class="repo-stars" title="GitHub Stargazers">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                        ${repo.stargazers_count.toLocaleString()}
                    </span>
                </div>
                
                <div class="card-body">
                    <h3 class="repo-title-text">${repo.name}</h3>
                    <p class="repo-desc">${repo.description ? (repo.description.length > 115 ? repo.description.substring(0, 115) + '...' : repo.description) : 'No description provided.'}</p>
                </div>

                <div class="card-footer">
                    <span class="lang-tag">${repo.language || 'General'}</span>
                    <div class="card-actions">
                        <a href="${repo.html_url}" target="_blank" class="code-btn" title="Inspect source code">Code</a>
                        <button class="download-trigger-btn" data-repo-id="${repo.id}">Download / OS</button>
                    </div>
                </div>
            </div>
        `).join('');

        attachCardListeners(repos);

        if (window.gsap) {
            gsap.from('.repo-card', {
                y: 25,
                opacity: 0,
                duration: 0.5,
                stagger: 0.04,
                ease: 'power2.out',
                clearProps: 'all'
            });
        }
    }

    function attachCardListeners(repos) {
        gridContainer.querySelectorAll('.creator-trigger').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                modalController.openProfileModal(el.dataset.owner);
            });
        });

        gridContainer.querySelectorAll('.download-trigger-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const repoId = Number(btn.dataset.repoId);
                const repo = repos.find(r => r.id === repoId);
                if (repo) modalController.openDownloadModal(repo);
            });
        });
    }

    // Filter pill interactions
    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            loadAndRender(pill.dataset.query);
        });
    });

    // Search input
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        const query = e.target.value.trim();
        searchTimeout = setTimeout(() => {
            if (query === '') {
                loadAndRender('stars:>10000');
            } else {
                loadAndRender(query);
            }
        }, 400);
    });

    // Initial load
    loadAndRender('stars:>10000');
});
