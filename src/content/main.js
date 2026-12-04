class BasecampEmailSearch {
  constructor() {
    this.modal = null;
    this.button = null;
    this.users = [];
    this.debounceTimeout = null;
    
    this.init();
  }

  cleanup() {
    // Remove existing button if it exists
    if (this.button && this.button.parentNode) {
      this.button.parentNode.removeChild(this.button);
      this.button = null;
    }
    
    // Also remove any orphaned buttons from previous instances
    const orphanedButtons = document.querySelectorAll('.basecamp-email-search-button');
    orphanedButtons.forEach(button => {
      if (button.parentNode) {
        button.parentNode.removeChild(button);
      }
    });
    
    // Remove existing modal if it exists
    if (this.modal && this.modal.parentNode) {
      this.modal.parentNode.removeChild(this.modal);
      this.modal = null;
    }
    
    // Clear any pending timeouts
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = null;
    }
    
  }

  init() {
    
    if (!this.isProjectHomePage()) {
      return;
    }
    this.addSeeEmailsButton();
  }

  isProjectHomePage() {
    return window.location.hostname.includes('basecamp.com') && 
           window.location.pathname.includes('/projects/');
  }

  extractUrlInfo() {
    const url = window.location.pathname;
    
    const accountMatch = url.match(/\/(\d+)\//);
    const projectMatch = url.match(/\/projects\/(\d+)/); // Remove trailing slash requirement
    
    const accountId = accountMatch ? accountMatch[1] : null;
    const bucketId = projectMatch ? projectMatch[1] : null;
    
    
    return {
      accountId: accountId,
      bucketId: bucketId
    };
  }

  addSeeEmailsButton() {
    const target = document.querySelector('.perma-toolbar__project-people');

    if (!target) {
      setTimeout(() => this.addSeeEmailsButton(), 500);
      return;
    }

    const existingButton = document.querySelector('.basecamp-email-search-button');
    if (existingButton) {
      this.button = existingButton;
      return;
    }

    this.button = document.createElement('a');
    this.button.href = '#';
    this.button.className = 'contents basecamp-email-search-button';
    this.button.title = 'Search team member emails';

    const iconWrap = document.createElement('span');
    iconWrap.className = 'btn btn--icon btn--round btn--sm';
    iconWrap.style.marginLeft = '10px';

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'svg-icon');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', 'M4 6h16c1.1 0 2 .9 2 2v8c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V8c0-1.1.9-2 2-2zm0 2v.4l8 5 8-5V8H4zm0 2.75V16h16v-5.25l-8 5-8-5z');
    svg.appendChild(path);
    iconWrap.appendChild(svg);

    const label = document.createElement('span');
    label.className = 'margin-left-4';
    label.textContent = 'See emails';

    this.button.appendChild(iconWrap);
    this.button.appendChild(label);
    target.appendChild(this.button);

    this.button.addEventListener('click', (e) => {
      e.preventDefault();
      this.showEmailModal();
    });
  }

  showEmailModal() {
    if (this.modal) {
      this.modal.style.display = 'flex';
      const input = this.modal.querySelector('.nav-menu__input');
      if (input) {
        input.focus();
      }
      return;
    }

    this.modal = document.createElement('div');
    this.modal.className = 'basecamp-email-modal-overlay';

    // Same structure as Basecamp's own "Go, jump, or search" menu so the
    // native nav-menu styles apply as-is.
    const sheet = document.createElement('div');
    sheet.className = 'nav-menu__sheet nav-menu__sheet--jump expanded_content';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-label', 'Search team member emails');

    const searchSection = document.createElement('section');
    searchSection.className = 'nav-menu__section nav-menu__section--jump';

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.className = 'input input--full-width search__query nav-menu__input';
    searchInput.placeholder = 'Search by name or email…';
    searchInput.spellcheck = false;
    searchInput.autocomplete = 'off';
    searchInput.setAttribute('role', 'combobox');
    searchInput.setAttribute('aria-autocomplete', 'list');
    searchInput.setAttribute('aria-expanded', 'true');
    searchInput.setAttribute('aria-label', 'Search team member emails');
    searchSection.appendChild(searchInput);

    const scroller = document.createElement('div');
    scroller.className = 'nav-menu__scroller';

    const resultsTree = document.createElement('div');
    resultsTree.className = 'nav-menu__results';
    resultsTree.setAttribute('role', 'tree');

    const peopleSection = document.createElement('section');
    peopleSection.className = 'nav-menu__section nav-menu__section--people nav-menu__section--receded';
    peopleSection.setAttribute('role', 'presentation');

    const header = document.createElement('h3');
    header.className = 'nav-menu__header';
    header.setAttribute('aria-hidden', 'true');
    header.textContent = 'People on this project';
    peopleSection.appendChild(header);

    const resultsList = document.createElement('ul');
    resultsList.className = 'basecamp-email-search-results list--unruled-actions list--unbulleted';
    resultsList.setAttribute('role', 'group');
    resultsList.setAttribute('aria-label', 'People on this project');
    peopleSection.appendChild(resultsList);

    resultsTree.appendChild(peopleSection);
    scroller.appendChild(resultsTree);
    sheet.appendChild(searchSection);
    sheet.appendChild(scroller);

    const copiedDiv = document.createElement('div');
    copiedDiv.className = 'basecamp-email-search-copied';
    copiedDiv.setAttribute('role', 'status');
    copiedDiv.textContent = 'Copied to clipboard!';
    sheet.appendChild(copiedDiv);

    this.modal.appendChild(sheet);
    document.body.appendChild(this.modal);

    this.attachModalEventListeners();
    searchInput.focus();
    this.loadAllTeamMembers();
  }

  attachModalEventListeners() {
    const input = this.modal.querySelector('.nav-menu__input');
    const results = this.modal.querySelector('.basecamp-email-search-results');
    const overlay = this.modal;

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.hideModal();
    });

    input.addEventListener('input', (e) => this.handleSearch(e.target.value));
    input.addEventListener('keydown', (e) => this.handleInputKeydown(e));
    results.addEventListener('click', (e) => this.handleResultClick(e));
    results.addEventListener('mousemove', (e) => {
      const row = e.target.closest('.nav-menu__result');
      if (row && row.getAttribute('aria-selected') !== 'true') this.selectRow(row);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal && this.modal.style.display !== 'none') {
        this.hideModal();
      }
    });
  }

  getRows() {
    if (!this.modal) return [];
    return Array.from(this.modal.querySelectorAll('.basecamp-email-search-results .nav-menu__result'));
  }

  selectRow(row) {
    // `content-filter__selected` is the class Basecamp's own menu highlights
    this.getRows().forEach(r => {
      r.setAttribute('aria-selected', r === row ? 'true' : 'false');
      r.classList.toggle('content-filter__selected', r === row);
    });
    if (row) row.scrollIntoView({ block: 'nearest' });
  }

  // Same keyboard model as the native jump menu: arrows move, Enter acts
  handleInputKeydown(event) {
    const rows = this.getRows();
    if (rows.length === 0) return;

    const current = rows.findIndex(r => r.getAttribute('aria-selected') === 'true');

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = current === -1 ? 0 : (current + step + rows.length) % rows.length;
      this.selectRow(rows[next]);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.copyRowEmail(rows[current === -1 ? 0 : current]);
    }
  }

  copyRowEmail(row) {
    const email = row ? row.getAttribute('data-email') : null;
    if (email) {
      this.copyToClipboard(email);
      this.showCopiedMessage();
    }
  }

  hideModal() {
    if (this.modal) {
      this.modal.style.display = 'none';
    }
  }

  handleSearch(query) {
    // Since we're filtering cached data locally, search can be instant
    if (!query.trim()) {
      // Show all users when search is empty
      this.loadAllTeamMembers();
      return;
    }
    this.searchUsers(query.trim());
  }

  async loadAllTeamMembers() {
    const results = this.modal.querySelector('.basecamp-email-search-results');
    this.clearElement(results);
    const loadingDiv = this.createSafeElement('div', 'basecamp-email-search-loading', 'Loading team members...');
    results.appendChild(loadingDiv);

    try {
      const users = await this.fetchUsers();
      this.displayResults(users);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error loading users:', error);
      this.clearElement(results);
      const errorDiv = this.createSafeElement('div', 'basecamp-email-search-error', 'Error loading team members. Please try again.');
      results.appendChild(errorDiv);
    }
  }

  async searchUsers(query) {
    if (!this.modal) return;
    
    const results = this.modal.querySelector('.basecamp-email-search-results');
    
    if (!query.trim()) {
      // Show all users when no search query
      const users = await this.fetchUsers();
      this.displayResults(users);
      return;
    }
    
    try {
      const users = await this.fetchUsers();
      const filteredUsers = this.filterUsers(users, query);
      this.displayResults(filteredUsers);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error searching users:', error);
      this.clearElement(results);
      const errorDiv = this.createSafeElement('div', 'basecamp-email-search-error', 'Error loading users. Please try again.');
      results.appendChild(errorDiv);
    }
  }

  async fetchUsers() {
    if (this.users.length > 0) {
      return this.users;
    }

    const { accountId, bucketId } = this.extractUrlInfo();
    
    if (!accountId || !bucketId) {
      throw new Error('Unable to extract account or bucket ID from URL');
    }

    // Project people endpoint: unlike the autocompletables endpoint, it still
    // includes `email_address`. Relative URLs keep requests on the current
    // host (3.basecamp.com or app.basecamp.com).
    let path = `/${accountId}/projects/${bucketId}/people.json`;
    const users = [];
    const maxPages = 50;

    for (let page = 0; path && page < maxPages; page++) {
      const response = await fetch(path, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        credentials: 'same-origin'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        users.push(...data);
      }

      path = this.getNextPagePath(response.headers.get('Link'));
    }

    this.users = users;
    return this.users;
  }

  getNextPagePath(linkHeader) {
    if (!linkHeader) return null;

    const match = linkHeader.match(/<([^>]+)>\s*;\s*rel="?next"?/);
    if (!match) return null;

    try {
      // Keep only path + query so the request stays same-origin
      const next = new URL(match[1], window.location.origin);
      return next.pathname + next.search;
    } catch (e) {
      return null;
    }
  }

  filterUsers(users, query) {
    const lowerQuery = query.toLowerCase();
    return users.filter(user => 
      user.name?.toLowerCase().includes(lowerQuery) ||
      user.email_address?.toLowerCase().includes(lowerQuery) ||
      user.title?.toLowerCase().includes(lowerQuery)
    );
  }

  displayResults(users) {
    if (!this.modal) return;
    
    const results = this.modal.querySelector('.basecamp-email-search-results');
    
    if (users.length === 0) {
      this.clearElement(results);
      const noResultsDiv = this.createSafeElement('div', 'basecamp-email-search-no-results', 'No team members found');
      results.appendChild(noResultsDiv);
      return;
    }

    this.clearElement(results);
    users.forEach((user, index) => {
      const item = document.createElement('li');
      item.className = index === 0 ? 'nav-menu__result content-filter__selected' : 'nav-menu__result';
      item.setAttribute('role', 'treeitem');
      item.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      item.setAttribute('data-email', user.email_address || '');
      item.setAttribute('data-name', user.name || '');

      const link = document.createElement('button');
      link.type = 'button';
      link.className = 'nav-menu__link';
      link.tabIndex = -1;
      link.title = user.email_address ? `Copy ${user.email_address}` : '';

      // Same avatar markup as the People rows of the native jump menu
      if (user.avatar_url) {
        const avatar = document.createElement('img');
        avatar.className = 'avatar nav-menu__icon nav-menu__icon--person pointer-events-none';
        avatar.src = user.avatar_url;
        avatar.alt = '';
        avatar.setAttribute('role', 'presentation');
        avatar.setAttribute('aria-hidden', 'true');
        avatar.loading = 'lazy';
        avatar.decoding = 'async';
        avatar.width = 24;
        avatar.height = 24;
        link.appendChild(avatar);
      } else {
        const icon = document.createElement('span');
        icon.className = 'nav-menu__icon nav-menu__icon--person';
        link.appendChild(icon);
      }

      const nameSpan = document.createElement('span');
      nameSpan.className = 'pointer-events-none';
      nameSpan.appendChild(document.createTextNode(`${user.name || 'No name'} `));

      const emailSpan = document.createElement('span');
      emailSpan.className = 'nav-menu__subtitle';
      emailSpan.textContent = user.email_address || 'No email';
      nameSpan.appendChild(emailSpan);

      link.appendChild(nameSpan);
      item.appendChild(link);
      results.appendChild(item);
    });
  }

  handleResultClick(event) {
    event.preventDefault();
    event.stopPropagation();

    const result = event.target.closest('.nav-menu__result');
    if (!result) return;

    this.selectRow(result);
    this.copyRowEmail(result);
  }

  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to copy to clipboard:', err);
      
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      textArea.style.top = '-999999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(textArea);
      }
    }
  }

  showCopiedMessage() {
    if (!this.modal) return;
    
    const copiedDiv = this.modal.querySelector('.basecamp-email-search-copied');
    if (!copiedDiv) {
      return;
    }
    
    // Show the message with CSS transition
    copiedDiv.classList.add('show');
    
    // Hide after 2 seconds
    setTimeout(() => {
      copiedDiv.classList.remove('show');
    }, 2000);
  }

  clearResults() {
    if (!this.modal) return;
    
    const results = this.modal.querySelector('.basecamp-email-search-results');
    this.clearElement(results);
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  createSafeElement(tag, className, textContent) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (textContent) element.textContent = textContent;
    return element;
  }

  clearElement(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  }
}

// Global instance tracker to prevent duplicates
let basecampEmailSearchInstance = null;

// Initialize on page load
function initializeExtension() {
  
  // Clean up previous instance if it exists
  if (basecampEmailSearchInstance) {
    basecampEmailSearchInstance.cleanup();
    basecampEmailSearchInstance = null;
  }
  
  // Create new instance
  basecampEmailSearchInstance = new BasecampEmailSearch();
}

// Handle initial page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeExtension);
} else {
  initializeExtension();
}

// Handle Turbo/SPA navigation (Basecamp uses Turbo for page transitions)
document.addEventListener('turbo:load', initializeExtension);
document.addEventListener('turbo:render', initializeExtension);

// Fallback for older Turbolinks
document.addEventListener('turbolinks:load', initializeExtension);

