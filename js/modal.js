import { fetchReleases, fetchUserProfile } from './api.js';

export function initModal() {
    const modal = document.getElementById('nexus-modal');
    const modalBody = document.getElementById('modal-content-body');
    const closeBtn = modal.querySelector('.modal-close');
    const backdrop = modal.querySelector('.modal-backdrop');

    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });

    return {
        openDownloadModal: async function(repo) {
            modalBody.innerHTML = `
                <div class="modal-loading">
                    <div class="spinner"></div>
                    <p>Fetching release artifacts & assets for ${repo.full_name}...</p>
                </div>
            `;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            const releases = await fetchReleases(repo.owner.login, repo.name);
            let latestRelease = releases.length > 0 ? releases[0] : null;
            let downloadAsset = null;

            if (latestRelease && latestRelease.assets && latestRelease.assets.length > 0) {
                downloadAsset = latestRelease.assets[0].browser_download_url;
            }

            const cloneCommand = `git clone ${repo.html_url}.git`;
            const wingetCommand = `winget install ${repo.full_name}`;
            const brewCommand = `brew install ${repo.name}`;
            const aptCommand = `sudo apt install ${repo.name}`;

            modalBody.innerHTML = `
                <div class="modal-header-section">
                    <span class="modal-tag">Deployment Hub</span>
                    <h3>${repo.full_name}</h3>
                    <p>${repo.description || 'No description provided.'}</p>
                </div>

                <div class="os-selector-tabs">
                    <button class="os-tab active" data-os="windows">Windows</button>
                    <button class="os-tab" data-os="macos">macOS</button>
                    <button class="os-tab" data-os="linux">Linux</button>
                    <button class="os-tab" data-os="source">Source Code</button>
                </div>

                <div class="os-content-panels">
                    <!-- Windows Panel -->
                    <div class="os-panel active" id="panel-windows">
                        <div class="panel-info">
                            <h4>Windows PowerShell Deployment</h4>
                            <p>${downloadAsset ? 'Official compiled binary asset detected.' : 'No release binary published yet. Use PowerShell winget or source clone.'}</p>
                        </div>
                        <div class="code-box">
                            <code>${downloadAsset ? `Invoke-WebRequest -Uri "${downloadAsset}" -OutFile "${repo.name}.zip"` : wingetCommand}</code>
                            <button class="copy-btn" data-clipboard="${downloadAsset ? `Invoke-WebRequest -Uri "${downloadAsset}" -OutFile "${repo.name}.zip"` : wingetCommand}">Copy Script</button>
                        </div>
                        ${downloadAsset ? `<a href="${downloadAsset}" target="_blank" class="primary-action-btn">Direct Binary Download (.zip)</a>` : ''}
                    </div>

                    <!-- macOS Panel -->
                    <div class="os-panel" id="panel-macos">
                        <div class="panel-info">
                            <h4>macOS Homebrew Deployment</h4>
                        </div>
                        <div class="code-box">
                            <code>${brewCommand}</code>
                            <button class="copy-btn" data-clipboard="${brewCommand}">Copy Command</button>
                        </div>
                    </div>

                    <!-- Linux Panel -->
                    <div class="os-panel" id="panel-linux">
                        <div class="panel-info">
                            <h4>Linux APT / Terminal Deployment</h4>
                        </div>
                        <div class="code-box">
                            <code>${aptCommand}</code>
                            <button class="copy-btn" data-clipboard="${aptCommand}">Copy Command</button>
                        </div>
                    </div>

                    <!-- Source Code Panel -->
                    <div class="os-panel" id="panel-source">
                        <div class="panel-info">
                            <h4>Raw Repository & PowerShell Git Clone</h4>
                        </div>
                        <div class="code-box">
                            <code>${cloneCommand}</code>
                            <button class="copy-btn" data-clipboard="${cloneCommand}">Copy Git Clone</button>
                        </div>
                        <a href="${repo.html_url}" target="_blank" class="secondary-action-btn">Inspect Repository on GitHub &rarr;</a>
                    </div>
                </div>
            `;

            // Tab switching logic inside modal
            const tabs = modalBody.querySelectorAll('.os-tab');
            const panels = modalBody.querySelectorAll('.os-panel');
            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    tabs.forEach(t => t.classList.remove('active'));
                    panels.forEach(p => p.classList.remove('active'));
                    tab.classList.add('active');
                    modalBody.querySelector(`#panel-${tab.dataset.os}`).classList.add('active');
                });
            });

            // Copy to clipboard buttons
            modalBody.querySelectorAll('.copy-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    navigator.clipboard.writeText(btn.dataset.clipboard);
                    const originalText = btn.textContent;
                    btn.textContent = 'Copied!';
                    setTimeout(() => { btn.textContent = originalText; }, 2000);
                });
            });
        },

        openProfileModal: async function(ownerLogin) {
            modalBody.innerHTML = `
                <div class="modal-loading">
                    <div class="spinner"></div>
                    <p>Fetching creator profile from GitHub API...</p>
                </div>
            `;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';

            const profile = await fetchUserProfile(ownerLogin);

            if (!profile) {
                modalBody.innerHTML = `<p class="error-msg">Could not load creator profile.</p>`;
                return;
            }

            modalBody.innerHTML = `
                <div class="creator-profile-card">
                    <img src="${profile.avatar_url}" alt="${profile.login}" class="profile-avatar">
                    <div class="profile-meta">
                        <span class="modal-tag">Repository Creator</span>
                        <h3>${profile.name || profile.login}</h3>
                        <p class="profile-bio">${profile.bio || 'Open source contributor and software engineer.'}</p>
                        <div class="profile-stats">
                            <div><strong>${profile.public_repos}</strong> Public Repos</div>
                            <div><strong>${profile.followers}</strong> Followers</div>
                            <div><strong>${profile.following}</strong> Following</div>
                        </div>
                        <a href="${profile.html_url}" target="_blank" class="primary-action-btn">View Full GitHub Profile &rarr;</a>
                    </div>
                </div>

                <div class="powershell-inspector-section">
                    <h4>Creator Activity PowerShell Diagnostic</h4>
                    <p>Simulated telemetry query for user <code>${profile.login}</code>:</p>
                    <div class="code-box">
                        <code>Get-GitHubUser -Username "${profile.login}" | Select-Object Name, PublicRepos, Followers, HtmlUrl</code>
                        <button class="copy-btn" data-clipboard="Get-GitHubUser -Username '${profile.login}' | Select-Object Name, PublicRepos, Followers, HtmlUrl">Copy Diagnostic</button>
                    </div>
                </div>
            `;

            modalBody.querySelectorAll('.copy-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    navigator.clipboard.writeText(btn.dataset.clipboard);
                    const originalText = btn.textContent;
                    btn.textContent = 'Copied!';
                    setTimeout(() => { btn.textContent = originalText; }, 2000);
                });
            });
        }
    };
}
