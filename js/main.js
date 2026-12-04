import { fetchRepositories } from './api.js';
import { initModal } from './modal.js';

document.addEventListener('DOMContentLoaded', async () => {
    const modalController = initModal();

    const gridContainer = document.getElementById('repo-grid');
    const searchInput = document.getElementById('repo-search');
    const repoCounter = document.getElementById('repo-counter');

    let allRepos = [];

    async function loadRepos(query = 'stars:>10000') {
        gridContainer.innerHTML = `
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Querying GitHub Public Registry...</p>
            </div>
        `;

        try {
            allRepos = await fetchRepositories(query);
            renderRepos(allRepos);
            repoCounter.textContent = `${allRepos.length} Repositories Indexed`;
        } catch (e) {
            gridContainer.innerHTML = `<div class="loading-state"><p>API limit reached or network error. Please try searching.</p></div>`;
        }
    }

    function renderRepos(repos) {
        if (!repos || repos.length === 0) {
            gridContainer.innerHTML = `<div class="loading-state"><p>No repositories found.</p></div>`;
            return;
        }

        gridContainer.innerHTML = repos.map((repo, index) => `
            <div class="repo-card" data-index="${index}">
                <div class="card-header">
                    <div class="creator-trigger" data-owner="${repo.owner.login}" title="View Creator Profile">
                        <img src="${repo.owner.avatar_url}" alt="${repo.owner.login}" class="creator-avatar" />
                        <span class="creator-name">${repo.owner.login}</span>
                    </div>
                    <span class="repo-stars">★ ${repo.stargazers_count.toLocaleString()}</span>
                </div>
                
                <div class="card-body">
                    <h3 class="repo-title-text">${repo.name}</h3>
                    <p class="repo-desc">${repo.description ? (repo.description.length > 110 ? repo.description.substring(0, 110) + '...' : repo.description) : 'No description provided.'}</p>
                </div>

                <div class="card-footer">
                    <span class="lang-tag">${repo.language || 'Code'}</span>
                    <div class="card-actions">
                        <a href="${repo.html_url}" target="_blank" class="code-btn">Code</a>
                        <button class="download-trigger-btn" data-repo-id="${repo.id}">Download</button>
                    </div>
                </div>
            </div>
        `).join('');

        attachListeners(repos);

        if (window.gsap) {
            gsap.from('.repo-card', {
                y: 20,
                opacity: 0,
                duration: 0.5,
                stagger: 0.04,
                ease: 'power2.out',
                clearProps: 'all'
            });
        }
    }

    function attachListeners(repos) {
        gridContainer.querySelectorAll('.creator-trigger').forEach(el => {
            el.addEventListener('click', (e) => {
                e.stopPropagation();
                modalController.openProfileModal(el.dataset.owner);
            });
        });

        gridContainer.querySelectorAll('.download-trigger-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const repo = repos.find(r => r.id === Number(btn.dataset.repoId));
                if (repo) modalController.openDownloadModal(repo);
            });
        });
    }

    let timeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(timeout);
        const q = e.target.value.trim();
        timeout = setTimeout(async () => {
            if (q === '') {
                loadRepos('stars:>10000');
            } else {
                loadRepos(q);
            }
        }, 400);
    });

    loadRepos('stars:>10000');
});
