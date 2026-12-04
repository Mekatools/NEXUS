export async function fetchRepositories(query = 'stars:>10000', sort = 'stars', order = 'desc') {
    try {
        const encodedQuery = encodeURIComponent(query);
        const url = `https://api.github.com/search/repositories?q=${encodedQuery}&sort=${sort}&order=${order}&per_page=18`;
        
        const response = await fetch(url, {
            headers: {
                'Accept': 'application/vnd.github.v3+json'
            }
        });

        if (!response.ok) {
            throw new Error(`GitHub API error: ${response.statusText}`);
        }

        const data = await response.json();
        return data.items || [];
    } catch (error) {
        console.error("Failed to fetch from GitHub API:", error);
        return getFallbackRepositories();
    }
}

export async function fetchReleases(owner, repo) {
    try {
        const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/releases`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });
        if (!response.ok) return [];
        const releases = await response.json();
        return Array.isArray(releases) ? releases : [];
    } catch (e) {
        console.warn("Could not fetch releases:", e);
        return [];
    }
}

export async function fetchUserProfile(username) {
    try {
        const response = await fetch(`https://api.github.com/users/${username}`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });
        if (!response.ok) return null;
        return await response.json();
    } catch (e) {
        console.warn("Could not fetch user profile:", e);
        return null;
    }
}

// Fallback data in case GitHub rate limits unauthenticated requests during intense testing
function getFallbackRepositories() {
    return [
        {
            id: 1,
            name: "vscode",
            full_name: "microsoft/vscode",
            description: "Visual Studio Code is a code editor redefined and optimized for building and debugging modern web and cloud applications.",
            stargazers_count: 156000,
            language: "TypeScript",
            html_url: "https://github.com/microsoft/vscode",
            owner: {
                login: "microsoft",
                avatar_url: "https://avatars.githubusercontent.com/u/61547?v=4",
                html_url: "https://github.com/microsoft"
            }
        },
        {
            id: 2,
            name: "react",
            full_name: "facebook/react",
            description: "The library for web and native user interfaces. Build once, render anywhere with declarative component structures.",
            stargazers_count: 224000,
            language: "JavaScript",
            html_url: "https://github.com/facebook/react",
            owner: {
                login: "facebook",
                avatar_url: "https://avatars.githubusercontent.com/u/69631?v=4",
                html_url: "https://github.com/facebook"
            }
        },
        {
            id: 3,
            name: "flutter",
            full_name: "flutter/flutter",
            description: "Flutter makes it easy and fast to build beautiful multi-platform apps from a single codebase.",
            stargazers_count: 162000,
            language: "Dart",
            html_url: "https://github.com/flutter/flutter",
            owner: {
                login: "flutter",
                avatar_url: "https://avatars.githubusercontent.com/u/14101776?v=4",
                html_url: "https://github.com/flutter"
            }
        },
        {
            id: 4,
            name: "neovim",
            full_name: "neovim/neovim",
            description: "Vim-fork focused on extensibility and usability. Built for power users who demand lightning-fast editing.",
            stargazers_count: 78000,
            language: "Vim Script",
            html_url: "https://github.com/neovim/neovim",
            owner: {
                login: "neovim",
                avatar_url: "https://avatars.githubusercontent.com/u/6478535?v=4",
                html_url: "https://github.com/neovim"
            }
        }
    ];
}
