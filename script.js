document.addEventListener('DOMContentLoaded', function() {
    const display = document.getElementById('resultsGrid');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const searchUser = document.getElementById('searchUser');
    const searchRepo = document.getElementById('searchRepo');
    const loadingState = document.getElementById('loadingState');
    const emptyState = document.getElementById('emptyState');
    const errorState = document.getElementById('errorState');
    const resultsTitle = document.getElementById('resultsTitle');
    const resultsCount = document.getElementById('resultsCount');
    const totalRepos = document.getElementById('totalRepos');
    const totalUsers = document.getElementById('totalUsers');
    const apiCalls = document.getElementById('apiCalls');
    const themeToggle = document.getElementById('themeToggle');
    
    let apiCallCount = 0;
    let totalUsersCount = 0;
    let totalReposCount = 0;

    hideAllStates();

    // event listeners
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Theme Toggle
    themeToggle.addEventListener('click', toggleTheme);

    // دالة البحث الرئيسية
    async function handleSearch() {
        const query = searchInput.value.trim();
        
        if (!query) {
            showError('Please enter a search term');
            return;
        }

        try {
            showLoading();
            updateApiCalls();
            
            if (searchUser.checked) {
                await searchUsers(query);
            } else {
                await searchRepositories(query);
            }
        } catch (error) {
            console.error('Search error:', error);
            showError(error.message);
        }
    }

    // البحث عن المستخدمين
    async function searchUsers(username) {
        const URL = `https://api.github.com/search/users?q=${encodeURIComponent(username)}&per_page=9`;
        
        const response = await fetch(URL);
        if (!response.ok) throw new Error(`User search failed: ${response.status}`);
        
        const data = await response.json();
        totalUsersCount += data.items.length;
        totalUsers.textContent = totalUsersCount;
        
        displayUsers(data.items);
    }

    // البحث عن المستودعات
    async function searchRepositories(repoName) {
        const URL = `https://api.github.com/search/repositories?q=${encodeURIComponent(repoName)}&per_page=9&sort=stars`;
        
        const response = await fetch(URL);
        if (!response.ok) throw new Error(`Repo search failed: ${response.status}`);
        
        const data = await response.json();
        totalReposCount += data.items.length;
        totalRepos.textContent = totalReposCount;
        
        displayRepositories(data.items);
    }

    // عرض المستخدمين
    function displayUsers(users) {
        hideAllStates();
        
        if (users.length === 0) {
            showEmpty();
            return;
        }

        resultsTitle.textContent = 'Users Found';
        resultsCount.textContent = `${users.length} users`;

        const usersHTML = users.map(user => `
            <div class="user-card">
                <div class="user-header">
                    <img src="${user.avatar_url}" alt="${user.login}" class="user-avatar">
                    <div class="user-info">
                        <h3 class="user-name">${user.login}</h3>
                        <a href="${user.html_url}" target="_blank" class="profile-link">
                            <i class="fas fa-external-link-alt"></i>
                            View Profile
                        </a>
                    </div>
                </div>
                <button class="details-btn" onclick="getUserDetails('${user.login}')">
                    <i class="fas fa-info-circle"></i>
                    View Details
                </button>
            </div>
        `).join('');

        display.innerHTML = usersHTML;
        display.style.display = 'grid';
    }

    // عرض المستودعات
    function displayRepositories(repos) {
        hideAllStates();
        
        if (repos.length === 0) {
            showEmpty();
            return;
        }

        resultsTitle.textContent = 'Repositories Found';
        resultsCount.textContent = `${repos.length} repositories`;

        const reposHTML = repos.map(repo => `
            <div class="repo-card">
                <div class="repo-header">
                    <div class="repo-owner">
                        <img src="${repo.owner.avatar_url}" alt="${repo.owner.login}" class="owner-avatar">
                        <span class="owner-name">${repo.owner.login}</span>
                    </div>
                    <div class="repo-stats">
                        <span class="stat">
                            <i class="fas fa-star"></i>
                            ${repo.stargazers_count.toLocaleString()}
                        </span>
                        <span class="stat">
                            <i class="fas fa-code-branch"></i>
                            ${repo.forks_count.toLocaleString()}
                        </span>
                    </div>
                </div>
                
                <h3 class="repo-name">
                    <a href="${repo.html_url}" target="_blank">${repo.name}</a>
                </h3>
                
                <p class="repo-description">${repo.description || 'No description available'}</p>
                
                <div class="repo-meta">
                    <span class="repo-language">
                        <span class="language-dot"></span>
                        ${repo.language || 'Not specified'}
                    </span>
                    <span class="repo-updated">Updated ${new Date(repo.updated_at).toLocaleDateString()}</span>
                </div>
                
                ${repo.topics && repo.topics.length > 0 ? `
                    <div class="repo-topics">
                        ${repo.topics.slice(0, 3).map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `).join('');

        display.innerHTML = reposHTML;
        display.style.display = 'grid';
    }

    // الحصول على تفاصيل مستخدم معين
    window.getUserDetails = async function(username) {
        try {
            showLoading();
            updateApiCalls();
            
            const URL = `https://api.github.com/users/${username}`;
            const response = await fetch(URL);
            
            if (!response.ok) throw new Error(`User details failed: ${response.status}`);
            
            const user = await response.json();
            displayUserDetails(user);
        } catch (error) {
            console.error('Error fetching user details:', error);
            showError(error.message);
        }
    };

    // عرض تفاصيل المستخدم الكاملة
    function displayUserDetails(user) {
        hideAllStates();
        
        display.innerHTML = `
            <div class="user-detail-card">
                <div class="user-detail-header">
                    <img src="${user.avatar_url}" alt="${user.login}" class="detail-avatar">
                    <div class="user-detail-info">
                        <h2>${user.name || user.login}</h2>
                        <p class="user-username">@${user.login}</p>
                        <p class="user-bio">${user.bio || 'No bio available'}</p>
                    </div>
                </div>
                
                <div class="user-stats-grid">
                    <div class="stat-item">
                        <i class="fas fa-book"></i>
                        <div class="stat-content">
                            <span class="stat-number">${user.public_repos}</span>
                            <span class="stat-label">Repositories</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-users"></i>
                        <div class="stat-content">
                            <span class="stat-number">${user.followers}</span>
                            <span class="stat-label">Followers</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-user-plus"></i>
                        <div class="stat-content">
                            <span class="stat-number">${user.following}</span>
                            <span class="stat-label">Following</span>
                        </div>
                    </div>
                    <div class="stat-item">
                        <i class="fas fa-code"></i>
                        <div class="stat-content">
                            <span class="stat-number">${user.public_gists}</span>
                            <span class="stat-label">Gists</span>
                        </div>
                    </div>
                </div>
                
                <div class="user-meta-info">
                    ${user.company ? `
                        <div class="meta-item">
                            <i class="fas fa-building"></i>
                            <span>${user.company}</span>
                        </div>
                    ` : ''}
                    
                    ${user.location ? `
                        <div class="meta-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${user.location}</span>
                        </div>
                    ` : ''}
                    
                    ${user.blog ? `
                        <div class="meta-item">
                            <i class="fas fa-link"></i>
                            <a href="${user.blog}" target="_blank">${user.blog}</a>
                        </div>
                    ` : ''}
                    
                    ${user.email ? `
                        <div class="meta-item">
                            <i class="fas fa-envelope"></i>
                            <a href="mailto:${user.email}">${user.email}</a>
                        </div>
                    ` : ''}
                </div>
                
                <div class="user-actions">
                    <a href="${user.html_url}" target="_blank" class="profile-btn">
                        <i class="fab fa-github"></i>
                        View GitHub Profile
                    </a>
                    <button class="back-btn" onclick="handleSearch()">
                        <i class="fas fa-arrow-left"></i>
                        Back to Search
                    </button>
                </div>
            </div>
        `;
        display.style.display = 'block';
    }

    // إدارة الحالات
    function hideAllStates() {
        loadingState.style.display = 'none';
        emptyState.style.display = 'none';
        errorState.style.display = 'none';
        display.style.display = 'none';
    }

    function showLoading() {
        hideAllStates();
        loadingState.style.display = 'block';
    }

    function showEmpty() {
        hideAllStates();
        emptyState.style.display = 'block';
    }

    function showError(message) {
        hideAllStates();
        errorState.style.display = 'block';
        document.getElementById('errorMessage').textContent = message;
    }

    function updateApiCalls() {
        apiCallCount++;
        apiCalls.textContent = apiCallCount;
    }

    // Theme Toggle Function
    function toggleTheme() {
        document.body.classList.toggle('light-mode');
        const icon = themeToggle.querySelector('i');
        const text = themeToggle.querySelector('span');
        
        if (document.body.classList.contains('light-mode')) {
            icon.className = 'fas fa-sun';
            text.textContent = 'Light Mode';
        } else {
            icon.className = 'fas fa-moon';
            text.textContent = 'Night Mode';
        }
    }
    window.handleSearch = handleSearch;
});