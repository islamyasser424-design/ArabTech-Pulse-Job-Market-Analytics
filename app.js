/* ==========================================================================
   ArabTech Pulse — Live Interactive Analytics Dashboard Engine
   Pure Static ES6+ · Chart.js 4.x · PapaParse 5.x · Live Google Sheets CSV
   ========================================================================== */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // Configuration & Constants
  // --------------------------------------------------------------------------
  const CONFIG = Object.freeze({
    FACT_JOBS_URL:
      'https://docs.google.com/spreadsheets/d/1myWt8JZlM0R3OlTJNb6hX8VgC41N2qUzLu5arx4M9Ck/gviz/tq?tqx=out:csv&sheet=Fact_Jobs',
    BRIDGE_SKILLS_URL:
      'https://docs.google.com/spreadsheets/d/1myWt8JZlM0R3OlTJNb6hX8VgC41N2qUzLu5arx4M9Ck/gviz/tq?tqx=out:csv&sheet=Bridge_Skills',
    AUTO_REFRESH_MS: 5 * 60 * 1000, // 5 minutes
    FETCH_TIMEOUT_MS: 25 * 1000,
    PAGE_SIZE: 20,
    THEME_STORAGE_KEY: 'arabtech-pulse-theme',
  });

  const BRAND = Object.freeze({
    navy: '#071324',
    blue: '#0066FF',
    cyan: '#00B4D8',
    orange: '#FF6B00',
    sky: '#38BDF8',
    deepCyan: '#0284C7',
    slateBlue: '#1E3A5F',
    darkBlue: '#2563EB',
  });

  const SENIORITY_ORDER = [
    'Intern / Fresh',
    'Junior',
    'Mid-Level / Unspecified',
    'Senior',
    'Lead / Manager',
    'Principal / Leadership',
  ];

  // Canonical display labels for skills while preserving raw keys for filtering
  const SKILL_DISPLAY_MAP = Object.freeze({
    '.net': '.NET',
    'active directory': 'Active Directory',
    'ai agents': 'AI Agents',
    'aws': 'AWS',
    'ccna': 'CCNA',
    'ccnp': 'CCNP',
    'ci/cd': 'CI/CD',
    'dax': 'DAX',
    'dbt': 'dbt',
    'etl': 'ETL',
    'gcp': 'GCP',
    'graphql': 'GraphQL',
    'iso 27001': 'ISO 27001',
    'itil': 'ITIL',
    'javascript': 'JavaScript',
    'langchain': 'LangChain',
    'llm': 'LLM',
    'microsoft dynamics': 'Microsoft Dynamics',
    'mikrotik': 'MikroTik',
    'mongodb': 'MongoDB',
    'mysql': 'MySQL',
    'n8n': 'n8n',
    'next.js': 'Next.js',
    'node.js': 'Node.js',
    'office 365': 'Office 365',
    'openai': 'OpenAI',
    'oracle erp': 'Oracle ERP',
    'owasp': 'OWASP',
    'php': 'PHP',
    'postgresql': 'PostgreSQL',
    'power bi': 'Power BI',
    'pytorch': 'PyTorch',
    'rag': 'RAG',
    'rest api': 'REST API',
    'sap': 'SAP',
    'siem': 'SIEM',
    'soc': 'SOC',
    'sql': 'SQL',
    'sql server': 'SQL Server',
    'tensorflow': 'TensorFlow',
    'typescript': 'TypeScript',
    'vmware': 'VMware',
  });

  const FILTER_LABELS = Object.freeze({
    target_country: 'Country',
    tech_domain: 'Tech Domain',
    seniority_level: 'Seniority',
    is_remote: 'Work Mode',
    posted_month: 'Month',
    salary_status: 'Salary',
    skill: 'Skill',
    search: 'Search',
  });

  const EMPTY_ARRAY = Object.freeze([]);
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // --------------------------------------------------------------------------
  // Centralized Application State
  // --------------------------------------------------------------------------
  const filterState = {
    target_country: '',
    tech_domain: '',
    seniority_level: '',
    is_remote: '',
    posted_month: '',
    salary_status: '',
    skill: '',
    search: '',
  };

  const appState = {
    jobs: [],
    skillsByJobId: new Map(), // Map<job_id, string[]>
    filteredJobs: [],
    sortedJobs: [],
    sortCol: 'date_posted',
    sortDir: 'desc',
    currentPage: 1,
    isLoaded: false,
    isSyncing: false,
    theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
    refreshTimerId: null,
    charts: {},
  };

  // --------------------------------------------------------------------------
  // DOM Element References
  // --------------------------------------------------------------------------
  const dom = {};

  function cacheDom() {
    dom.statusDot = document.getElementById('status-dot');
    dom.lastUpdatedText = document.getElementById('last-updated-text');
    dom.syncNowBtn = document.getElementById('sync-now-btn');
    dom.themeToggleBtn = document.getElementById('theme-toggle-btn');
    dom.themeToggleLabel = document.getElementById('theme-toggle-label');
    dom.brandHomeLink = document.getElementById('brand-home-link');

    dom.errorBanner = document.getElementById('error-banner');
    dom.errorTitle = document.getElementById('error-title');
    dom.errorMessage = document.getElementById('error-message');
    dom.retrySyncBtn = document.getElementById('retry-sync-btn');
    dom.dismissErrorBtn = document.getElementById('dismiss-error-btn');

    dom.loadingSkeleton = document.getElementById('loading-skeleton');
    dom.dashboardContent = document.getElementById('dashboard-content');

    // Slicers
    dom.filterSearch = document.getElementById('filter-search');
    dom.clearSearchBtn = document.getElementById('clear-search-btn');
    dom.filterCountry = document.getElementById('filter-country');
    dom.filterDomain = document.getElementById('filter-domain');
    dom.filterSeniority = document.getElementById('filter-seniority');
    dom.filterRemote = document.getElementById('filter-remote');
    dom.filterMonth = document.getElementById('filter-month');
    dom.filterSalary = document.getElementById('filter-salary');

    dom.activeFiltersBar = document.getElementById('active-filters-bar');
    dom.filterChips = document.getElementById('filter-chips');
    dom.clearAllBtn = document.getElementById('clear-all-filters-btn');
    dom.emptyResetBtn = document.getElementById('empty-reset-btn');

    // KPIs
    dom.kpiTotalValue = document.getElementById('kpi-total-value');
    dom.kpiTotalShare = document.getElementById('kpi-total-share');
    dom.kpiTotalSub = document.getElementById('kpi-total-sub');
    dom.kpiRemoteValue = document.getElementById('kpi-remote-value');
    dom.kpiRemoteSub = document.getElementById('kpi-remote-sub');
    dom.kpiSalaryValue = document.getElementById('kpi-salary-value');
    dom.kpiSalarySub = document.getElementById('kpi-salary-sub');
    dom.kpiSkillValue = document.getElementById('kpi-skill-value');
    dom.kpiSkillSub = document.getElementById('kpi-skill-sub');

    // Chart elements
    dom.canvases = {
      month: document.getElementById('chart-month'),
      country: document.getElementById('chart-country'),
      skills: document.getElementById('chart-skills'),
      seniority: document.getElementById('chart-seniority'),
      domain: document.getElementById('chart-domain'),
      salary: document.getElementById('chart-salary'),
    };
    dom.chartEmpties = {
      month: document.getElementById('empty-chart-month'),
      country: document.getElementById('empty-chart-country'),
      skills: document.getElementById('empty-chart-skills'),
      seniority: document.getElementById('empty-chart-seniority'),
      domain: document.getElementById('empty-chart-domain'),
      salary: document.getElementById('empty-chart-salary'),
    };
    dom.chartHints = {
      month: document.getElementById('hint-chart-month'),
      country: document.getElementById('hint-chart-country'),
      skills: document.getElementById('hint-chart-skills'),
      seniority: document.getElementById('hint-chart-seniority'),
      domain: document.getElementById('hint-chart-domain'),
      salary: document.getElementById('hint-chart-salary'),
    };
    dom.chartClears = {
      month: document.getElementById('clear-chart-month'),
      country: document.getElementById('clear-chart-country'),
      skills: document.getElementById('clear-chart-skills'),
      seniority: document.getElementById('clear-chart-seniority'),
      domain: document.getElementById('clear-chart-domain'),
      salary: document.getElementById('clear-chart-salary'),
    };

    // Table
    dom.tableTotalBadge = document.getElementById('table-total-badge');
    dom.exportCsvBtn = document.getElementById('export-csv-btn');
    dom.jobsTableBody = document.getElementById('jobs-table-body');
    dom.tableEmptyState = document.getElementById('table-empty-state');
    dom.paginationFooter = document.getElementById('table-pagination-footer');
    dom.paginationInfo = document.getElementById('pagination-info');
    dom.paginationControls = document.getElementById('pagination-controls');
    dom.sortButtons = Array.from(document.querySelectorAll('.sort-btn'));
  }

  // --------------------------------------------------------------------------
  // Sanitization, Parsing & Formatting Helpers
  // --------------------------------------------------------------------------
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanString(value) {
    return value == null ? '' : String(value).trim();
  }

  function parseBoolean(value) {
    const norm = cleanString(value).toLowerCase();
    return norm === 'true' || norm === '1' || norm === 'yes' || norm === 'remote';
  }

  function parseSalary(value) {
    if (value === null || value === undefined) return null;
    const cleaned = String(value).replace(/[^0-9.-]/g, '').trim();
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) && num > 0 ? num : null;
  }

  function sanitizeHttpUrl(rawUrl) {
    const trimmed = cleanString(rawUrl);
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch (_) {
      return '';
    }
    return '';
  }

  function formatNumber(n) {
    return new Intl.NumberFormat('en-US').format(Math.round(n));
  }

  function formatCurrency(n) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(n);
  }

  function formatPercent(ratio) {
    return `${(ratio * 100).toFixed(1)}%`;
  }

  function normalizeYearMonth(raw, fallbackDate) {
    const candidate = cleanString(raw) || cleanString(fallbackDate);
    if (!candidate) return '';
    const iso = /^(\d{4})[-/](\d{1,2})(?:[-/]\d{1,2})?/.exec(candidate);
    if (iso) {
      const year = parseInt(iso[1], 10);
      const month = parseInt(iso[2], 10);
      if (month >= 1 && month <= 12) {
        return `${year}-${String(month).padStart(2, '0')}`;
      }
    }
    return cleanString(raw);
  }

  function yearMonthToIndex(ym) {
    const match = /^(\d{4})-(\d{2})$/.exec(ym);
    if (!match) return null;
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    if (month < 1 || month > 12) return null;
    return year * 12 + (month - 1);
  }

  function indexToYearMonth(idx) {
    const year = Math.floor(idx / 12);
    const month = (idx % 12) + 1;
    return `${year}-${String(month).padStart(2, '0')}`;
  }

  function compareYearMonthAsc(a, b) {
    const ia = yearMonthToIndex(a);
    const ib = yearMonthToIndex(b);
    if (ia !== null && ib !== null) return ia - ib;
    if (ia !== null) return -1;
    if (ib !== null) return 1;
    return a.localeCompare(b);
  }

  function buildContinuousMonthKeys(countsMap) {
    const rawKeys = Array.from(countsMap.keys());
    if (!rawKeys.length) return [];

    let minIdx = Infinity;
    let maxIdx = -Infinity;
    const nonIsoKeys = [];

    for (let i = 0; i < rawKeys.length; i++) {
      const idx = yearMonthToIndex(rawKeys[i]);
      if (idx !== null) {
        if (idx < minIdx) minIdx = idx;
        if (idx > maxIdx) maxIdx = idx;
      } else {
        nonIsoKeys.push(rawKeys[i]);
      }
    }

    const keys = [];
    if (minIdx !== Infinity && maxIdx !== -Infinity && maxIdx - minIdx <= 120) {
      for (let idx = minIdx; idx <= maxIdx; idx++) {
        keys.push(indexToYearMonth(idx));
      }
    } else {
      rawKeys
        .filter((k) => yearMonthToIndex(k) !== null)
        .sort(compareYearMonthAsc)
        .forEach((k) => keys.push(k));
    }

    nonIsoKeys.sort((a, b) => a.localeCompare(b)).forEach((k) => keys.push(k));
    return keys;
  }

  function formatMonthLabel(ym, compact) {
    const match = /^(\d{4})-(\d{2})$/.exec(ym);
    if (!match) return ym || 'Unknown';
    const year = match[1];
    const monthIdx = parseInt(match[2], 10) - 1;
    const monthName = MONTH_NAMES[monthIdx] || match[2];
    return compact ? `${monthName} '${year.slice(2)}` : `${monthName} ${year}`;
  }

  function formatSkillLabel(rawSkill) {
    const key = cleanString(rawSkill).toLowerCase();
    if (!key) return '';
    if (SKILL_DISPLAY_MAP[key]) return SKILL_DISPLAY_MAP[key];
    return key.replace(/\b([a-z])/g, (m) => m.toUpperCase());
  }

  function formatTimeHMS(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  }

  function computeMedian(numbers) {
    if (!numbers.length) return null;
    const sorted = numbers.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // --------------------------------------------------------------------------
  // Theme System (Light / Dark + Dynamic Chart.js Re-theming)
  // --------------------------------------------------------------------------
  function getChartTheme(theme) {
    const isDark = theme === 'dark';
    return {
      isDark,
      textPrimary: isDark ? '#F1F5F9' : '#071324',
      textSecondary: isDark ? '#94A3B8' : '#4A5568',
      gridColor: isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(7, 19, 36, 0.07)',
      axisBorder: isDark ? '#1E2F47' : '#E2E8F0',
      surface: isDark ? '#0D1B2E' : '#FFFFFF',
      tooltipBg: isDark ? '#060D1A' : '#071324',
      tooltipBorder: isDark ? '#2C4363' : '#1E2F47',
      tooltipTitle: '#F8FAFC',
      tooltipBody: '#CBD5E1',
      dimAlpha: isDark ? 0.22 : 0.20,
      doughnutPalette: isDark
        ? [BRAND.blue, BRAND.cyan, BRAND.orange, '#60A5FA', BRAND.deepCyan, '#A5F3FC']
        : [BRAND.navy, BRAND.blue, BRAND.cyan, BRAND.orange, BRAND.deepCyan, '#67E8F9'],
    };
  }

  function syncThemeButtonUI() {
    const isDark = appState.theme === 'dark';
    dom.themeToggleBtn.setAttribute('aria-pressed', String(isDark));
    dom.themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    dom.themeToggleLabel.textContent = isDark ? 'Light' : 'Dark';
  }

  function setTheme(nextTheme, persist) {
    appState.theme = nextTheme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', appState.theme);
    if (persist) {
      try {
        localStorage.setItem(CONFIG.THEME_STORAGE_KEY, appState.theme);
      } catch (_) {
        // Ignore storage restrictions
      }
    }
    syncThemeButtonUI();
    if (appState.isLoaded) {
      rethemeChartsInPlace();
    }
  }

  function rethemeChartsInPlace() {
    // Re-render all charts immediately with updated theme colors & styling without touching filters or data
    renderAllCharts(true);
  }

  // --------------------------------------------------------------------------
  // Live Google Sheets Data Fetch & Parse (PapaParse 5.x)
  // --------------------------------------------------------------------------
  async function fetchSheetCsv(baseUrl, sheetLabel) {
    const separator = baseUrl.includes('?') ? '&' : '?';
    const url = `${baseUrl}${separator}t=${Date.now()}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.FETCH_TIMEOUT_MS);

    let response;
    try {
      response = await fetch(url, {
        method: 'GET',
        mode: 'cors',
        cache: 'no-store',
        signal: controller.signal,
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error(`Timed out while fetching ${sheetLabel} from Google Sheets.`);
      }
      throw new Error(
        `Network or CORS error loading ${sheetLabel}. Ensure you are online and the Google Sheet is shared as "Anyone with the link (Viewer)".`
      );
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      throw new Error(`Google Sheets returned HTTP ${response.status} for ${sheetLabel}.`);
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const text = await response.text();
    const head = text.trimStart().slice(0, 80).toLowerCase();
    if (contentType.includes('text/html') || head.startsWith('<!doctype') || head.startsWith('<html')) {
      throw new Error(
        `Google Sheets returned a sign-in page instead of CSV for ${sheetLabel}. Open the spreadsheet and set Share → General access → "Anyone with the link" (Viewer).`
      );
    }

    if (typeof Papa === 'undefined') {
      throw new Error('PapaParse failed to load from CDN. Check network access and retry.');
    }

    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: 'greedy',
      transformHeader: (header) => header.trim(),
    });

    if (!parsed.meta || !Array.isArray(parsed.meta.fields) || !parsed.meta.fields.includes('job_id')) {
      throw new Error(`Unexpected CSV schema in ${sheetLabel}: missing required "job_id" column.`);
    }

    return parsed.data;
  }

  function normalizeDataset(rawFactRows, rawSkillRows) {
    const skillsMap = new Map();
    const skillSets = new Map();

    for (let i = 0; i < rawSkillRows.length; i++) {
      const row = rawSkillRows[i];
      const jobId = cleanString(row.job_id);
      const skillRaw = cleanString(row.skill).toLowerCase();
      if (!jobId || !skillRaw) continue;

      let set = skillSets.get(jobId);
      if (!set) {
        set = new Set();
        skillSets.set(jobId, set);
      }
      set.add(skillRaw);
    }

    skillSets.forEach((set, jobId) => {
      skillsMap.set(jobId, Array.from(set));
    });

    const jobs = [];
    const seenJobIds = new Set();

    for (let i = 0; i < rawFactRows.length; i++) {
      const r = rawFactRows[i];
      const jobId = cleanString(r.job_id);
      if (!jobId || seenJobIds.has(jobId)) continue;
      seenJobIds.add(jobId);

      const title = cleanString(r.title) || 'Untitled Role';
      const company = cleanString(r.company) || 'Undisclosed Company';
      const targetCountry = cleanString(r.target_country) || 'Unspecified';
      const techDomain = cleanString(r.tech_domain) || 'Unspecified';
      const seniorityLevel = cleanString(r.seniority_level) || 'Unspecified';
      const datePosted = cleanString(r.date_posted);
      const postedMonth = normalizeYearMonth(r.posted_month, datePosted);
      const rawSalaryStatus = cleanString(r.salary_status);
      const salaryStatus = /^disclosed$/i.test(rawSalaryStatus) ? 'Disclosed' : 'Not Disclosed';
      const salaryMonthly = parseSalary(r.salary_monthly_usd);
      const salaryAnnual = parseSalary(r.salary_annual_usd);
      const isRemote = parseBoolean(r.is_remote);
      const isEmerging = parseBoolean(r.is_emerging_role);

      jobs.push({
        job_id: jobId,
        site: cleanString(r.site),
        tech_domain: techDomain,
        is_emerging_role: isEmerging,
        search_role: cleanString(r.search_role),
        title,
        company,
        target_country: targetCountry,
        location: cleanString(r.location),
        job_type: cleanString(r.job_type),
        is_remote: isRemote,
        date_posted: datePosted,
        job_url: sanitizeHttpUrl(r.job_url),
        seniority_level: seniorityLevel,
        salary_monthly_usd: salaryMonthly,
        salary_annual_usd: salaryAnnual,
        posted_month: postedMonth,
        salary_status: salaryStatus,
        _searchBlob: `${title} ${company}`.toLowerCase(),
      });
    }

    return { jobs, skillsByJobId: skillsMap };
  }

  function showErrorBanner(title, message) {
    dom.errorTitle.textContent = title;
    dom.errorMessage.textContent = message;
    dom.errorBanner.classList.remove('hidden');
  }

  function hideErrorBanner() {
    dom.errorBanner.classList.add('hidden');
  }

  function setSyncIndicator(status, text) {
    dom.statusDot.classList.remove('is-live', 'is-syncing', 'is-error');
    if (status === 'live') dom.statusDot.classList.add('is-live');
    if (status === 'syncing') dom.statusDot.classList.add('is-syncing');
    if (status === 'error') dom.statusDot.classList.add('is-error');
    if (text) dom.lastUpdatedText.textContent = text;
  }

  async function syncData(options) {
    const isInitial = Boolean(options && options.initial);
    const isSilent = Boolean(options && options.silent);
    if (appState.isSyncing) return;

    appState.isSyncing = true;
    dom.syncNowBtn.disabled = true;
    dom.syncNowBtn.classList.add('is-loading');

    if (!isSilent) {
      setSyncIndicator('syncing', appState.isLoaded ? dom.lastUpdatedText.textContent : 'Syncing live sheets…');
    } else {
      setSyncIndicator('syncing');
    }

    try {
      const [rawFactRows, rawSkillRows] = await Promise.all([
        fetchSheetCsv(CONFIG.FACT_JOBS_URL, 'Fact_Jobs'),
        fetchSheetCsv(CONFIG.BRIDGE_SKILLS_URL, 'Bridge_Skills'),
      ]);

      const { jobs, skillsByJobId } = normalizeDataset(rawFactRows, rawSkillRows);
      appState.jobs = jobs;
      appState.skillsByJobId = skillsByJobId;
      appState.isLoaded = true;

      hideErrorBanner();
      populateSlicers();
      syncSlicerDomFromState();

      dom.loadingSkeleton.classList.add('hidden');
      dom.dashboardContent.classList.remove('hidden');

      recomputeAndRender({ preservePage: !isInitial });
      setSyncIndicator('live', `Last Updated: ${formatTimeHMS(new Date())}`);
    } catch (err) {
      const msg = err && err.message ? err.message : 'An unexpected error occurred while fetching spreadsheet data.';
      setSyncIndicator('error', appState.isLoaded ? dom.lastUpdatedText.textContent : 'Sync failed');
      showErrorBanner(
        appState.isLoaded ? 'Background refresh failed — showing last synced snapshot' : 'Unable to load live Google Sheets data',
        msg
      );
      if (!appState.isLoaded) {
        dom.loadingSkeleton.classList.add('hidden');
      }
    } finally {
      appState.isSyncing = false;
      dom.syncNowBtn.disabled = false;
      dom.syncNowBtn.classList.remove('is-loading');
    }
  }

  // --------------------------------------------------------------------------
  // Slicers Population & Filter State Synchronization
  // --------------------------------------------------------------------------
  function populateSelect(selectEl, values, defaultLabel, formatOptionLabel, activeValue) {
    const fragment = document.createDocumentFragment();
    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = defaultLabel;
    fragment.appendChild(defaultOpt);

    const valueList = values.slice();
    if (activeValue && !valueList.includes(activeValue)) {
      valueList.unshift(activeValue);
    }

    for (let i = 0; i < valueList.length; i++) {
      const val = valueList[i];
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = formatOptionLabel ? formatOptionLabel(val) : val;
      fragment.appendChild(opt);
    }

    selectEl.textContent = '';
    selectEl.appendChild(fragment);
    selectEl.value = activeValue || '';
  }

  function populateSlicers() {
    const countries = new Set();
    const domains = new Set();
    const seniorities = new Set();
    const months = new Set();

    for (let i = 0; i < appState.jobs.length; i++) {
      const j = appState.jobs[i];
      if (j.target_country) countries.add(j.target_country);
      if (j.tech_domain) domains.add(j.tech_domain);
      if (j.seniority_level) seniorities.add(j.seniority_level);
      if (j.posted_month) months.add(j.posted_month);
    }

    const sortedCountries = Array.from(countries).sort((a, b) => a.localeCompare(b));
    const sortedDomains = Array.from(domains).sort((a, b) => a.localeCompare(b));
    const sortedSeniorities = Array.from(seniorities).sort((a, b) => {
      const ia = SENIORITY_ORDER.indexOf(a);
      const ib = SENIORITY_ORDER.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    const sortedMonths = Array.from(months).sort((a, b) => compareYearMonthAsc(b, a));

    populateSelect(dom.filterCountry, sortedCountries, 'All Countries', null, filterState.target_country);
    populateSelect(dom.filterDomain, sortedDomains, 'All Domains', null, filterState.tech_domain);
    populateSelect(dom.filterSeniority, sortedSeniorities, 'All Levels', null, filterState.seniority_level);
    populateSelect(
      dom.filterMonth,
      sortedMonths,
      'All Months',
      (ym) => `${formatMonthLabel(ym, false)} (${ym})`,
      filterState.posted_month
    );
  }

  function syncSlicerDomFromState() {
    dom.filterCountry.value = filterState.target_country;
    dom.filterDomain.value = filterState.tech_domain;
    dom.filterSeniority.value = filterState.seniority_level;
    dom.filterRemote.value = filterState.is_remote;
    dom.filterMonth.value = filterState.posted_month;
    dom.filterSalary.value = filterState.salary_status;

    if (dom.filterSearch.value !== filterState.search) {
      dom.filterSearch.value = filterState.search;
    }

    dom.filterCountry.classList.toggle('is-active', Boolean(filterState.target_country));
    dom.filterDomain.classList.toggle('is-active', Boolean(filterState.tech_domain));
    dom.filterSeniority.classList.toggle('is-active', Boolean(filterState.seniority_level));
    dom.filterRemote.classList.toggle('is-active', Boolean(filterState.is_remote));
    dom.filterMonth.classList.toggle('is-active', Boolean(filterState.posted_month));
    dom.filterSalary.classList.toggle('is-active', Boolean(filterState.salary_status));
    dom.filterSearch.classList.toggle('is-active', Boolean(filterState.search));
    dom.clearSearchBtn.classList.toggle('hidden', !filterState.search);
  }

  function setFilter(key, value) {
    filterState[key] = value || '';
    syncSlicerDomFromState();
    recomputeAndRender({ preservePage: false });
  }

  function toggleFilter(key, value) {
    const nextValue = filterState[key] === value ? '' : value;
    setFilter(key, nextValue);
  }

  function clearAllFilters() {
    Object.keys(filterState).forEach((k) => {
      filterState[k] = '';
    });
    syncSlicerDomFromState();
    recomputeAndRender({ preservePage: false });
  }

  // --------------------------------------------------------------------------
  // Core Filtering Engine (Supports Cross-Filtering with Dimension Exclusion)
  // --------------------------------------------------------------------------
  function getFilteredJobs(excludeKey) {
    const country = excludeKey === 'target_country' ? '' : filterState.target_country;
    const domain = excludeKey === 'tech_domain' ? '' : filterState.tech_domain;
    const seniority = excludeKey === 'seniority_level' ? '' : filterState.seniority_level;
    const remote = excludeKey === 'is_remote' ? '' : filterState.is_remote;
    const month = excludeKey === 'posted_month' ? '' : filterState.posted_month;
    const salary = excludeKey === 'salary_status' ? '' : filterState.salary_status;
    const skill = excludeKey === 'skill' ? '' : filterState.skill;
    const search = excludeKey === 'search' ? '' : filterState.search.trim().toLowerCase();

    const skillsMap = appState.skillsByJobId;
    const out = [];

    for (let i = 0; i < appState.jobs.length; i++) {
      const job = appState.jobs[i];
      if (country && job.target_country !== country) continue;
      if (domain && job.tech_domain !== domain) continue;
      if (seniority && job.seniority_level !== seniority) continue;
      if (remote === 'Remote' && !job.is_remote) continue;
      if (remote === 'On-site' && job.is_remote) continue;
      if (month && job.posted_month !== month) continue;
      if (salary && job.salary_status !== salary) continue;
      if (search && !job._searchBlob.includes(search)) continue;
      if (skill) {
        const jobSkills = skillsMap.get(job.job_id);
        if (!jobSkills || !jobSkills.includes(skill)) continue;
      }
      out.push(job);
    }

    return out;
  }

  function recomputeAndRender(options) {
    if (!appState.isLoaded) return;
    const preservePage = Boolean(options && options.preservePage);
    appState.filteredJobs = getFilteredJobs(null);

    if (!preservePage) {
      appState.currentPage = 1;
    }

    renderActiveFilterChips();
    renderKpis();
    renderAllCharts(false);
    sortAndRenderTable();
  }

  // --------------------------------------------------------------------------
  // Active Filter Chips Rendering
  // --------------------------------------------------------------------------
  function formatFilterChipValue(key, val) {
    if (key === 'posted_month') return formatMonthLabel(val, false);
    if (key === 'skill') return formatSkillLabel(val);
    if (key === 'search') return `"${val}"`;
    return val;
  }

  function renderActiveFilterChips() {
    const entries = Object.entries(filterState).filter(([, v]) => Boolean(v && String(v).trim()));

    if (!entries.length) {
      dom.activeFiltersBar.classList.add('hidden');
      dom.filterChips.textContent = '';
      return;
    }

    dom.activeFiltersBar.classList.remove('hidden');
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < entries.length; i++) {
      const [key, value] = entries[i];
      const chip = document.createElement('span');
      chip.className = key === 'skill' ? 'filter-chip filter-chip-orange' : 'filter-chip';

      const keySpan = document.createElement('span');
      keySpan.className = 'filter-chip-key';
      keySpan.textContent = `${FILTER_LABELS[key] || key}:`;

      const valSpan = document.createElement('span');
      valSpan.className = 'filter-chip-val';
      valSpan.textContent = formatFilterChipValue(key, value);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'filter-chip-remove';
      removeBtn.setAttribute('aria-label', `Remove ${FILTER_LABELS[key] || key} filter`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', () => setFilter(key, ''));

      chip.appendChild(keySpan);
      chip.appendChild(valSpan);
      chip.appendChild(removeBtn);
      fragment.appendChild(chip);
    }

    dom.filterChips.textContent = '';
    dom.filterChips.appendChild(fragment);
  }

  // --------------------------------------------------------------------------
  // KPI Strip Rendering (4 Cards)
  // --------------------------------------------------------------------------
  function renderKpis() {
    const filtered = appState.filteredJobs;
    const totalAll = appState.jobs.length;
    const count = filtered.length;

    // 1. Total Jobs
    dom.kpiTotalValue.textContent = formatNumber(count);
    const shareOfTotal = totalAll > 0 ? count / totalAll : 0;
    dom.kpiTotalShare.textContent = formatPercent(shareOfTotal);

    let emergingCount = 0;
    let remoteCount = 0;
    const disclosedSalaries = [];
    const skillCounts = new Map();

    for (let i = 0; i < count; i++) {
      const job = filtered[i];
      if (job.is_emerging_role) emergingCount++;
      if (job.is_remote) remoteCount++;
      if (job.salary_status === 'Disclosed' && job.salary_monthly_usd !== null) {
        disclosedSalaries.push(job.salary_monthly_usd);
      }
      const skills = appState.skillsByJobId.get(job.job_id) || EMPTY_ARRAY;
      for (let s = 0; s < skills.length; s++) {
        const sk = skills[s];
        skillCounts.set(sk, (skillCounts.get(sk) || 0) + 1);
      }
    }

    if (count === totalAll) {
      dom.kpiTotalSub.textContent = `${formatNumber(emergingCount)} emerging roles across full dataset`;
    } else {
      dom.kpiTotalSub.textContent = `of ${formatNumber(totalAll)} total · ${formatNumber(emergingCount)} emerging`;
    }

    // 2. Remote Share (%)
    if (count === 0) {
      dom.kpiRemoteValue.textContent = '—';
      dom.kpiRemoteSub.textContent = 'No jobs in current view';
    } else {
      dom.kpiRemoteValue.textContent = formatPercent(remoteCount / count);
      dom.kpiRemoteSub.textContent = `${formatNumber(remoteCount)} remote · ${formatNumber(count - remoteCount)} on-site`;
    }

    // 3. Median Monthly Salary (USD — Disclosed non-empty numeric rows only)
    const medianSalary = computeMedian(disclosedSalaries);
    if (medianSalary === null) {
      dom.kpiSalaryValue.textContent = '—';
      dom.kpiSalarySub.textContent = 'No disclosed salaries in view';
    } else {
      dom.kpiSalaryValue.textContent = formatCurrency(medianSalary);
      const disclosedPct = count > 0 ? formatPercent(disclosedSalaries.length / count) : '0.0%';
      dom.kpiSalarySub.textContent = `${formatNumber(disclosedSalaries.length)} disclosed (${disclosedPct} of view)`;
    }

    // 4. Top In-Demand Skill (from filtered Bridge_Skills)
    let topSkill = '';
    let topSkillCount = 0;
    skillCounts.forEach((cnt, sk) => {
      if (cnt > topSkillCount || (cnt === topSkillCount && sk < topSkill)) {
        topSkill = sk;
        topSkillCount = cnt;
      }
    });

    if (!topSkill) {
      dom.kpiSkillValue.textContent = '—';
      dom.kpiSkillSub.textContent = 'No matched skills in view';
    } else {
      dom.kpiSkillValue.textContent = formatSkillLabel(topSkill);
      dom.kpiSkillValue.title = formatSkillLabel(topSkill);
      const skillShare = count > 0 ? formatPercent(topSkillCount / count) : '0.0%';
      dom.kpiSkillSub.textContent = `${formatNumber(topSkillCount)} jobs (${skillShare} of view)`;
    }
  }

  // --------------------------------------------------------------------------
  // Charts Engine (6 Interactive Cross-Filtering Chart.js 4.x Charts)
  // --------------------------------------------------------------------------
  function updateChartCardChrome(chartKey, filterKey, defaultHint, formattedActiveValue) {
    const activeVal = filterState[filterKey];
    const hintEl = dom.chartHints[chartKey];
    const clearEl = dom.chartClears[chartKey];

    if (activeVal) {
      hintEl.textContent = `Filtered: ${formattedActiveValue} — click again to clear`;
      clearEl.classList.remove('hidden');
    } else {
      hintEl.textContent = defaultHint;
      clearEl.classList.add('hidden');
    }
  }

  function setChartEmpty(chartKey, isEmpty) {
    dom.chartEmpties[chartKey].classList.toggle('hidden', !isEmpty);
    dom.canvases[chartKey].style.visibility = isEmpty ? 'hidden' : 'visible';
  }

  function baseTooltipConfig(theme) {
    return {
      backgroundColor: theme.tooltipBg,
      titleColor: theme.tooltipTitle,
      bodyColor: theme.tooltipBody,
      borderColor: theme.tooltipBorder,
      borderWidth: 1,
      padding: 11,
      cornerRadius: 8,
      displayColors: true,
      boxPadding: 5,
      titleFont: { family: 'Inter, sans-serif', size: 12.5, weight: '600' },
      bodyFont: { family: 'Inter, sans-serif', size: 12, weight: '500' },
    };
  }

  function isInsideChartArea(chart, event) {
    const area = chart.chartArea;
    if (!area || event.x == null || event.y == null) return false;
    return event.x >= area.left && event.x <= area.right && event.y >= area.top && event.y <= area.bottom;
  }

  function renderAllCharts(instant) {
    if (typeof Chart === 'undefined') return;
    const theme = getChartTheme(appState.theme);
    Chart.defaults.font.family = 'Inter, -apple-system, BlinkMacSystemFont, sans-serif';
    Chart.defaults.color = theme.textSecondary;

    const animMode = instant ? 'none' : undefined;

    renderMonthChart(theme, animMode);
    renderCountryChart(theme, animMode);
    renderSkillsChart(theme, animMode);
    renderSeniorityChart(theme, animMode);
    renderDomainChart(theme, animMode);
    renderSalaryByCountryChart(theme, animMode);
  }

  // 1. Jobs by Month (Line / Area)
  function renderMonthChart(theme, animMode) {
    const jobs = getFilteredJobs('posted_month');
    const counts = new Map();
    for (let i = 0; i < jobs.length; i++) {
      const m = jobs[i].posted_month;
      if (m) counts.set(m, (counts.get(m) || 0) + 1);
    }

    const keys = buildContinuousMonthKeys(counts);
    const labels = keys.map((k) => formatMonthLabel(k, true));
    const values = keys.map((k) => counts.get(k) || 0);
    const selected = filterState.posted_month;

    updateChartCardChrome(
      'month',
      'posted_month',
      'Click any month point to filter timeline',
      selected ? formatMonthLabel(selected, false) : ''
    );
    setChartEmpty('month', keys.length === 0);

    const pointBg = keys.map((k, idx) => {
      if (selected) {
        return k === selected ? BRAND.orange : hexToRgba(BRAND.blue, theme.dimAlpha);
      }
      return values[idx] > 0 ? BRAND.blue : hexToRgba(BRAND.cyan, 0.45);
    });
    const pointBorder = keys.map((k, idx) => {
      if (selected && k === selected) return theme.surface;
      if (selected) return hexToRgba(BRAND.blue, theme.dimAlpha);
      return values[idx] > 0 ? theme.surface : 'transparent';
    });
    const pointRadius = keys.map((k, idx) => {
      if (selected) return k === selected ? 7 : (values[idx] > 0 ? 3 : 2);
      if (values[idx] === 0) return 2.5;
      return keys.length > 18 ? 3.5 : 4.5;
    });

    const useAutoSkip = keys.length > 14;
    const xMaxRotation = keys.length > 10 ? 35 : 0;

    const ctx = dom.canvases.month.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 270);
    gradient.addColorStop(0, theme.isDark ? 'rgba(0, 102, 255, 0.34)' : 'rgba(0, 102, 255, 0.22)');
    gradient.addColorStop(0.7, theme.isDark ? 'rgba(0, 180, 216, 0.08)' : 'rgba(0, 180, 216, 0.05)');
    gradient.addColorStop(1, 'rgba(0, 180, 216, 0)');

    if (!appState.charts.month) {
      appState.charts.month = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Job Postings',
              data: values,
              borderColor: BRAND.blue,
              backgroundColor: gradient,
              borderWidth: 2.4,
              fill: true,
              tension: 0.25,
              cubicInterpolationMode: 'monotone',
              pointBackgroundColor: pointBg,
              pointBorderColor: pointBorder,
              pointBorderWidth: 2,
              pointRadius,
              pointHoverRadius: 7,
              pointHitRadius: 16,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          onHover: (event, _elements, chart) => {
            chart.canvas.style.cursor = isInsideChartArea(chart, event) && chart.$rawKeys && chart.$rawKeys.length
              ? 'pointer'
              : 'default';
          },
          onClick: (event, _elements, chart) => {
            if (!isInsideChartArea(chart, event)) return;
            const pts = chart.getElementsAtEventForMode(event, 'index', { intersect: false }, true);
            if (!pts.length || !chart.$rawKeys) return;
            const rawMonth = chart.$rawKeys[pts[0].index];
            if (rawMonth) toggleFilter('posted_month', rawMonth);
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              ...baseTooltipConfig(theme),
              callbacks: {
                title: (items) => {
                  const chart = items[0] && items[0].chart;
                  const key = chart && chart.$rawKeys ? chart.$rawKeys[items[0].dataIndex] : '';
                  return key ? `${formatMonthLabel(key, false)} (${key})` : '';
                },
                label: (item) => ` ${formatNumber(item.parsed.y)} ${item.parsed.y === 1 ? 'job' : 'jobs'}`,
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { color: theme.axisBorder },
              ticks: {
                color: theme.textSecondary,
                font: { size: 11 },
                maxRotation: xMaxRotation,
                minRotation: 0,
                autoSkip: useAutoSkip,
                maxTicksLimit: 14,
              },
            },
            y: {
              beginAtZero: true,
              grid: { color: theme.gridColor },
              border: { display: false },
              ticks: {
                color: theme.textSecondary,
                font: { size: 11 },
                precision: 0,
              },
            },
          },
        },
      });
    } else {
      const chart = appState.charts.month;
      chart.data.labels = labels;
      const ds = chart.data.datasets[0];
      ds.data = values;
      ds.borderColor = selected ? hexToRgba(BRAND.blue, 0.55) : BRAND.blue;
      ds.backgroundColor = gradient;
      ds.pointBackgroundColor = pointBg;
      ds.pointBorderColor = pointBorder;
      ds.pointRadius = pointRadius;

      chart.options.plugins.tooltip = {
        ...chart.options.plugins.tooltip,
        ...baseTooltipConfig(theme),
      };
      chart.options.scales.x.border.color = theme.axisBorder;
      chart.options.scales.x.ticks.color = theme.textSecondary;
      chart.options.scales.x.ticks.autoSkip = useAutoSkip;
      chart.options.scales.x.ticks.maxRotation = xMaxRotation;
      chart.options.scales.y.grid.color = theme.gridColor;
      chart.options.scales.y.ticks.color = theme.textSecondary;
      chart.update(animMode);
    }

    appState.charts.month.$rawKeys = keys;
  }

  // 2. Jobs by Country (Horizontal Bar)
  function renderCountryChart(theme, animMode) {
    const jobs = getFilteredJobs('target_country');
    const counts = new Map();
    for (let i = 0; i < jobs.length; i++) {
      const c = jobs[i].target_country;
      if (c) counts.set(c, (counts.get(c) || 0) + 1);
    }

    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    const keys = entries.map(([k]) => k);
    const values = entries.map(([, v]) => v);
    const selected = filterState.target_country;

    updateChartCardChrome('country', 'target_country', 'Click a country bar to cross-filter', selected);
    setChartEmpty('country', keys.length === 0);

    const colors = keys.map((k, idx) => {
      if (selected) {
        return k === selected ? BRAND.orange : hexToRgba(BRAND.blue, theme.dimAlpha);
      }
      return idx === 0 ? BRAND.blue : idx === 1 ? '#1A75FF' : idx === 2 ? '#0092E6' : BRAND.cyan;
    });

    const ctx = dom.canvases.country.getContext('2d');

    if (!appState.charts.country) {
      appState.charts.country = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: keys,
          datasets: [
            {
              label: 'Jobs',
              data: values,
              backgroundColor: colors,
              borderRadius: 6,
              borderSkipped: false,
              barPercentage: 0.68,
              categoryPercentage: 0.82,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          onHover: (event, _elements, chart) => {
            chart.canvas.style.cursor = isInsideChartArea(chart, event) && chart.$rawKeys && chart.$rawKeys.length
              ? 'pointer'
              : 'default';
          },
          onClick: (event, _elements, chart) => {
            if (!isInsideChartArea(chart, event)) return;
            const hits = chart.getElementsAtEventForMode(event, 'nearest', { axis: 'y', intersect: false }, true);
            if (!hits.length || !chart.$rawKeys) return;
            const country = chart.$rawKeys[hits[0].index];
            if (country) toggleFilter('target_country', country);
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              ...baseTooltipConfig(theme),
              callbacks: {
                label: (item) => {
                  const total = item.dataset.data.reduce((sum, v) => sum + v, 0);
                  const pct = total > 0 ? ((item.parsed.x / total) * 100).toFixed(1) : '0.0';
                  return ` ${formatNumber(item.parsed.x)} jobs (${pct}%)`;
                },
              },
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              grid: { color: theme.gridColor },
              border: { display: false },
              ticks: { color: theme.textSecondary, font: { size: 11 }, precision: 0 },
            },
            y: {
              grid: { display: false },
              border: { color: theme.axisBorder },
              ticks: { color: theme.textPrimary, font: { size: 12, weight: '500' } },
            },
          },
        },
      });
    } else {
      const chart = appState.charts.country;
      chart.data.labels = keys;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].backgroundColor = colors;

      chart.options.plugins.tooltip = {
        ...chart.options.plugins.tooltip,
        ...baseTooltipConfig(theme),
      };
      chart.options.scales.x.grid.color = theme.gridColor;
      chart.options.scales.x.ticks.color = theme.textSecondary;
      chart.options.scales.y.border.color = theme.axisBorder;
      chart.options.scales.y.ticks.color = theme.textPrimary;
      chart.update(animMode);
    }

    appState.charts.country.$rawKeys = keys;
  }

  // 3. Top 12 Skills (Horizontal Bar joined from Bridge_Skills)
  function renderSkillsChart(theme, animMode) {
    const jobs = getFilteredJobs('skill');
    const counts = new Map();
    const skillsMap = appState.skillsByJobId;

    for (let i = 0; i < jobs.length; i++) {
      const skList = skillsMap.get(jobs[i].job_id) || EMPTY_ARRAY;
      for (let s = 0; s < skList.length; s++) {
        const sk = skList[s];
        counts.set(sk, (counts.get(sk) || 0) + 1);
      }
    }

    const sorted = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    let top12 = sorted.slice(0, 12);
    const selected = filterState.skill;

    // Ensure actively selected skill remains visible if it exists in the slice
    if (selected && counts.has(selected) && !top12.some(([k]) => k === selected)) {
      top12 = top12.slice(0, 11).concat([[selected, counts.get(selected)]]);
    }

    const keys = top12.map(([k]) => k);
    const labels = keys.map((k) => formatSkillLabel(k));
    const values = top12.map(([, v]) => v);

    updateChartCardChrome(
      'skills',
      'skill',
      'Joined from Bridge_Skills — click a skill to filter',
      selected ? formatSkillLabel(selected) : ''
    );
    setChartEmpty('skills', keys.length === 0);

    const colors = keys.map((k, idx) => {
      if (selected) {
        return k === selected ? BRAND.orange : hexToRgba(BRAND.cyan, theme.dimAlpha);
      }
      return idx < 3 ? BRAND.blue : idx < 7 ? '#008EE6' : BRAND.cyan;
    });

    const ctx = dom.canvases.skills.getContext('2d');

    if (!appState.charts.skills) {
      appState.charts.skills = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Job Mentions',
              data: values,
              backgroundColor: colors,
              borderRadius: 5,
              borderSkipped: false,
              barPercentage: 0.72,
              categoryPercentage: 0.85,
            },
          ],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          onHover: (event, _elements, chart) => {
            chart.canvas.style.cursor = isInsideChartArea(chart, event) && chart.$rawKeys && chart.$rawKeys.length
              ? 'pointer'
              : 'default';
          },
          onClick: (event, _elements, chart) => {
            if (!isInsideChartArea(chart, event)) return;
            const hits = chart.getElementsAtEventForMode(event, 'nearest', { axis: 'y', intersect: false }, true);
            if (!hits.length || !chart.$rawKeys) return;
            const skillKey = chart.$rawKeys[hits[0].index];
            if (skillKey) toggleFilter('skill', skillKey);
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              ...baseTooltipConfig(theme),
              callbacks: {
                label: (item) => ` ${formatNumber(item.parsed.x)} job mentions`,
              },
            },
          },
          scales: {
            x: {
              beginAtZero: true,
              grid: { color: theme.gridColor },
              border: { display: false },
              ticks: { color: theme.textSecondary, font: { size: 11 }, precision: 0 },
            },
            y: {
              grid: { display: false },
              border: { color: theme.axisBorder },
              ticks: { color: theme.textPrimary, font: { size: 11.5, weight: '500' } },
            },
          },
        },
      });
    } else {
      const chart = appState.charts.skills;
      chart.data.labels = labels;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].backgroundColor = colors;

      chart.options.plugins.tooltip = {
        ...chart.options.plugins.tooltip,
        ...baseTooltipConfig(theme),
      };
      chart.options.scales.x.grid.color = theme.gridColor;
      chart.options.scales.x.ticks.color = theme.textSecondary;
      chart.options.scales.y.border.color = theme.axisBorder;
      chart.options.scales.y.ticks.color = theme.textPrimary;
      chart.update(animMode);
    }

    appState.charts.skills.$rawKeys = keys;
  }

  // 4. Seniority Distribution (Doughnut)
  function renderSeniorityChart(theme, animMode) {
    const jobs = getFilteredJobs('seniority_level');
    const counts = new Map();
    for (let i = 0; i < jobs.length; i++) {
      const s = jobs[i].seniority_level;
      if (s) counts.set(s, (counts.get(s) || 0) + 1);
    }

    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    const keys = entries.map(([k]) => k);
    const values = entries.map(([, v]) => v);
    const selected = filterState.seniority_level;

    updateChartCardChrome('seniority', 'seniority_level', 'Click a slice or legend item to filter', selected);
    setChartEmpty('seniority', keys.length === 0);

    const palette = theme.doughnutPalette;
    const colors = keys.map((k, idx) => {
      const base = palette[idx % palette.length];
      if (!selected) return base;
      return k === selected ? BRAND.orange : hexToRgba(base, theme.dimAlpha);
    });
    const offsets = keys.map((k) => (selected && k === selected ? 10 : 0));

    const ctx = dom.canvases.seniority.getContext('2d');

    if (!appState.charts.seniority) {
      appState.charts.seniority = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: keys,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderColor: theme.surface,
              borderWidth: 2,
              hoverOffset: 6,
              offset: offsets,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '62%',
          onHover: (_event, elements, chart) => {
            chart.canvas.style.cursor = elements.length ? 'pointer' : 'default';
          },
          onClick: (_event, elements, chart) => {
            if (!elements.length || !chart.$rawKeys) return;
            const level = chart.$rawKeys[elements[0].index];
            if (level) toggleFilter('seniority_level', level);
          },
          plugins: {
            legend: {
              position: 'bottom',
              onClick: (_e, legendItem, legend) => {
                const chart = legend.chart;
                const level = chart.$rawKeys && chart.$rawKeys[legendItem.index];
                if (level) toggleFilter('seniority_level', level);
              },
              onHover: (_e, _item, legend) => {
                legend.chart.canvas.style.cursor = 'pointer';
              },
              onLeave: (_e, _item, legend) => {
                legend.chart.canvas.style.cursor = 'default';
              },
              labels: {
                color: theme.textPrimary,
                usePointStyle: true,
                pointStyle: 'circle',
                boxWidth: 8,
                boxHeight: 8,
                padding: 12,
                font: { size: 11.5, weight: '500' },
              },
            },
            tooltip: {
              ...baseTooltipConfig(theme),
              callbacks: {
                label: (item) => {
                  const total = item.dataset.data.reduce((sum, v) => sum + v, 0);
                  const pct = total > 0 ? ((item.parsed / total) * 100).toFixed(1) : '0.0';
                  return ` ${item.label}: ${formatNumber(item.parsed)} (${pct}%)`;
                },
              },
            },
          },
        },
      });
    } else {
      const chart = appState.charts.seniority;
      chart.data.labels = keys;
      const ds = chart.data.datasets[0];
      ds.data = values;
      ds.backgroundColor = colors;
      ds.borderColor = theme.surface;
      ds.offset = offsets;

      chart.options.plugins.legend.labels.color = theme.textPrimary;
      chart.options.plugins.tooltip = {
        ...chart.options.plugins.tooltip,
        ...baseTooltipConfig(theme),
      };
      chart.update(animMode);
    }

    appState.charts.seniority.$rawKeys = keys;
  }

  // 5. Jobs by Tech Domain (Vertical Bar)
  function renderDomainChart(theme, animMode) {
    const jobs = getFilteredJobs('tech_domain');
    const counts = new Map();
    for (let i = 0; i < jobs.length; i++) {
      const d = jobs[i].tech_domain;
      if (d) counts.set(d, (counts.get(d) || 0) + 1);
    }

    const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
    const keys = entries.map(([k]) => k);
    const values = entries.map(([, v]) => v);
    const selected = filterState.tech_domain;

    updateChartCardChrome(
      'domain',
      'tech_domain',
      'Emerging roles highlighted in orange — click to filter',
      selected
    );
    setChartEmpty('domain', keys.length === 0);

    const colors = keys.map((k) => {
      const isEmergingDomain = /emerging/i.test(k);
      if (selected) {
        if (k === selected) return isEmergingDomain ? BRAND.orange : BRAND.blue;
        return hexToRgba(isEmergingDomain ? BRAND.orange : BRAND.blue, theme.dimAlpha);
      }
      return isEmergingDomain ? BRAND.orange : BRAND.blue;
    });

    const ctx = dom.canvases.domain.getContext('2d');

    if (!appState.charts.domain) {
      appState.charts.domain = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: keys,
          datasets: [
            {
              label: 'Jobs',
              data: values,
              backgroundColor: colors,
              borderRadius: 6,
              borderSkipped: false,
              maxBarThickness: 46,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onHover: (event, _elements, chart) => {
            chart.canvas.style.cursor = isInsideChartArea(chart, event) && chart.$rawKeys && chart.$rawKeys.length
              ? 'pointer'
              : 'default';
          },
          onClick: (event, _elements, chart) => {
            if (!isInsideChartArea(chart, event)) return;
            const hits = chart.getElementsAtEventForMode(event, 'nearest', { axis: 'x', intersect: false }, true);
            if (!hits.length || !chart.$rawKeys) return;
            const domain = chart.$rawKeys[hits[0].index];
            if (domain) toggleFilter('tech_domain', domain);
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              ...baseTooltipConfig(theme),
              callbacks: {
                label: (item) => {
                  const total = item.dataset.data.reduce((sum, v) => sum + v, 0);
                  const pct = total > 0 ? ((item.parsed.y / total) * 100).toFixed(1) : '0.0';
                  return ` ${formatNumber(item.parsed.y)} jobs (${pct}%)`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { color: theme.axisBorder },
              ticks: {
                color: theme.textSecondary,
                font: { size: 10.5, weight: '500' },
                maxRotation: 0,
                minRotation: 0,
                autoSkip: false,
                callback: function (_val, idx) {
                  const lbl = this.getLabelForValue(idx) || '';
                  if (lbl.length <= 13) return lbl;
                  if (lbl.includes(' & ')) {
                    const parts = lbl.split(' & ');
                    return [`${parts[0]} &`, parts.slice(1).join(' & ')];
                  }
                  const words = lbl.split(' ');
                  if (words.length >= 2) {
                    const mid = Math.ceil(words.length / 2);
                    return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
                  }
                  return lbl;
                },
              },
            },
            y: {
              beginAtZero: true,
              grid: { color: theme.gridColor },
              border: { display: false },
              ticks: { color: theme.textSecondary, font: { size: 11 }, precision: 0 },
            },
          },
        },
      });
    } else {
      const chart = appState.charts.domain;
      chart.data.labels = keys;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].backgroundColor = colors;

      chart.options.plugins.tooltip = {
        ...chart.options.plugins.tooltip,
        ...baseTooltipConfig(theme),
      };
      chart.options.scales.x.border.color = theme.axisBorder;
      chart.options.scales.x.ticks.color = theme.textSecondary;
      chart.options.scales.y.grid.color = theme.gridColor;
      chart.options.scales.y.ticks.color = theme.textSecondary;
      chart.update(animMode);
    }

    appState.charts.domain.$rawKeys = keys;
  }

  // 6. Average Monthly Salary by Country (Disclosed USD only)
  function renderSalaryByCountryChart(theme, animMode) {
    const jobs = getFilteredJobs('target_country');
    const byCountry = new Map();

    for (let i = 0; i < jobs.length; i++) {
      const j = jobs[i];
      if (j.salary_status !== 'Disclosed' || j.salary_monthly_usd === null) continue;
      const c = j.target_country;
      let list = byCountry.get(c);
      if (!list) {
        list = [];
        byCountry.set(c, list);
      }
      list.push(j.salary_monthly_usd);
    }

    const stats = [];
    byCountry.forEach((vals, country) => {
      const sum = vals.reduce((acc, v) => acc + v, 0);
      stats.push({
        country,
        avg: sum / vals.length,
        median: computeMedian(vals),
        n: vals.length,
      });
    });

    stats.sort((a, b) => b.avg - a.avg);
    const keys = stats.map((s) => s.country);
    const values = stats.map((s) => Math.round(s.avg));
    const selected = filterState.target_country;

    updateChartCardChrome(
      'salary',
      'target_country',
      'Disclosed USD salaries only — click a country to filter',
      selected
    );
    setChartEmpty('salary', keys.length === 0);

    const colors = keys.map((k) => {
      if (selected) {
        return k === selected ? BRAND.orange : hexToRgba(BRAND.cyan, theme.dimAlpha);
      }
      return BRAND.cyan;
    });

    const ctx = dom.canvases.salary.getContext('2d');

    if (!appState.charts.salary) {
      appState.charts.salary = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: keys,
          datasets: [
            {
              label: 'Avg Monthly Salary (USD)',
              data: values,
              backgroundColor: colors,
              borderRadius: 6,
              borderSkipped: false,
              maxBarThickness: 52,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          onHover: (event, _elements, chart) => {
            chart.canvas.style.cursor = isInsideChartArea(chart, event) && chart.$rawKeys && chart.$rawKeys.length
              ? 'pointer'
              : 'default';
          },
          onClick: (event, _elements, chart) => {
            if (!isInsideChartArea(chart, event)) return;
            const hits = chart.getElementsAtEventForMode(event, 'nearest', { axis: 'x', intersect: false }, true);
            if (!hits.length || !chart.$rawKeys) return;
            const country = chart.$rawKeys[hits[0].index];
            if (country) toggleFilter('target_country', country);
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              ...baseTooltipConfig(theme),
              callbacks: {
                label: (item) => {
                  const chart = item.chart;
                  const meta = chart.$salaryStats && chart.$salaryStats[item.dataIndex];
                  if (!meta) return ` Avg: ${formatCurrency(item.parsed.y)} / mo`;
                  return [
                    ` Avg: ${formatCurrency(meta.avg)} / mo`,
                    ` Median: ${formatCurrency(meta.median)} / mo`,
                    ` Sample: ${formatNumber(meta.n)} disclosed jobs`,
                  ];
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              border: { color: theme.axisBorder },
              ticks: { color: theme.textPrimary, font: { size: 11.5, weight: '500' } },
            },
            y: {
              beginAtZero: true,
              grid: { color: theme.gridColor },
              border: { display: false },
              ticks: {
                color: theme.textSecondary,
                font: { size: 11 },
                callback: (v) => (v >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : `$${v}`),
              },
            },
          },
        },
      });
    } else {
      const chart = appState.charts.salary;
      chart.data.labels = keys;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].backgroundColor = colors;

      chart.options.plugins.tooltip = {
        ...chart.options.plugins.tooltip,
        ...baseTooltipConfig(theme),
      };
      chart.options.scales.x.border.color = theme.axisBorder;
      chart.options.scales.x.ticks.color = theme.textPrimary;
      chart.options.scales.y.grid.color = theme.gridColor;
      chart.options.scales.y.ticks.color = theme.textSecondary;
      chart.update(animMode);
    }

    appState.charts.salary.$rawKeys = keys;
    appState.charts.salary.$salaryStats = stats;
  }

  // --------------------------------------------------------------------------
  // Interactive Data Table (Sorting, Pagination @ 20/page, CSV Export)
  // --------------------------------------------------------------------------
  function sortAndRenderTable() {
    const col = appState.sortCol;
    const dir = appState.sortDir === 'asc' ? 1 : -1;

    appState.sortedJobs = appState.filteredJobs.slice().sort((a, b) => {
      if (col === 'salary_monthly_usd') {
        const av = a.salary_status === 'Disclosed' ? a.salary_monthly_usd : null;
        const bv = b.salary_status === 'Disclosed' ? b.salary_monthly_usd : null;
        // Always push undisclosed/null salaries cleanly to the bottom
        if (av === null && bv === null) return 0;
        if (av === null) return 1;
        if (bv === null) return -1;
        return (av - bv) * dir;
      }

      if (col === 'is_remote') {
        return ((a.is_remote ? 1 : 0) - (b.is_remote ? 1 : 0)) * dir;
      }

      const av = cleanString(a[col]);
      const bv = cleanString(b[col]);
      if (!av && !bv) return 0;
      if (!av) return 1;
      if (!bv) return -1;
      return av.localeCompare(bv, undefined, { sensitivity: 'base' }) * dir;
    });

    updateSortHeaderAria();
    renderTablePage();
  }

  function updateSortHeaderAria() {
    for (let i = 0; i < dom.sortButtons.length; i++) {
      const btn = dom.sortButtons[i];
      const th = btn.closest('th');
      if (!th) continue;
      const col = btn.getAttribute('data-sort-col');
      if (col === appState.sortCol) {
        th.setAttribute('aria-sort', appState.sortDir === 'asc' ? 'ascending' : 'descending');
      } else {
        th.setAttribute('aria-sort', 'none');
      }
    }
  }

  function renderTablePage() {
    const rows = appState.sortedJobs;
    const total = rows.length;
    const totalPages = Math.max(1, Math.ceil(total / CONFIG.PAGE_SIZE));

    if (appState.currentPage > totalPages) appState.currentPage = totalPages;
    if (appState.currentPage < 1) appState.currentPage = 1;

    dom.tableTotalBadge.textContent = `${formatNumber(total)} ${total === 1 ? 'matching job' : 'matching jobs'}`;
    dom.exportCsvBtn.disabled = total === 0;

    if (total === 0) {
      dom.jobsTableBody.textContent = '';
      dom.tableEmptyState.classList.remove('hidden');
      dom.paginationFooter.classList.add('hidden');
      return;
    }

    dom.tableEmptyState.classList.add('hidden');
    dom.paginationFooter.classList.remove('hidden');

    const startIdx = (appState.currentPage - 1) * CONFIG.PAGE_SIZE;
    const endIdx = Math.min(startIdx + CONFIG.PAGE_SIZE, total);
    const pageRows = rows.slice(startIdx, endIdx);

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < pageRows.length; i++) {
      const job = pageRows[i];
      const tr = document.createElement('tr');

      // 1. Title (linked to job_url in new tab — strictly sanitized via DOM nodes)
      const tdTitle = document.createElement('td');
      const titleWrap = document.createElement('div');
      titleWrap.className = 'cell-title-wrap';

      if (job.job_url) {
        const link = document.createElement('a');
        link.className = 'job-link';
        link.href = job.job_url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = job.title;
        link.title = job.title;
        titleWrap.appendChild(link);
      } else {
        const span = document.createElement('span');
        span.className = 'job-link';
        span.textContent = job.title;
        span.title = job.title;
        titleWrap.appendChild(span);
      }

      if (job.is_emerging_role) {
        const tag = document.createElement('span');
        tag.className = 'tag-emerging';
        tag.textContent = 'Emerging';
        titleWrap.appendChild(tag);
      }
      tdTitle.appendChild(titleWrap);
      tr.appendChild(tdTitle);

      // 2. Company
      const tdCompany = document.createElement('td');
      tdCompany.className = 'cell-company';
      tdCompany.textContent = job.company;
      tdCompany.title = job.company;
      tr.appendChild(tdCompany);

      // 3. Country
      const tdCountry = document.createElement('td');
      tdCountry.className = 'cell-country';
      tdCountry.textContent = job.target_country;
      tr.appendChild(tdCountry);

      // 4. Seniority
      const tdSeniority = document.createElement('td');
      tdSeniority.className = 'cell-seniority';
      tdSeniority.textContent = job.seniority_level;
      tr.appendChild(tdSeniority);

      // 5. Remote
      const tdRemote = document.createElement('td');
      const remoteBadge = document.createElement('span');
      remoteBadge.className = job.is_remote ? 'badge-mode badge-remote' : 'badge-mode badge-onsite';
      remoteBadge.textContent = job.is_remote ? 'Remote' : 'On-site';
      tdRemote.appendChild(remoteBadge);
      tr.appendChild(tdRemote);

      // 6. Monthly Salary (USD)
      const tdSalary = document.createElement('td');
      tdSalary.className = 'cell-salary tabular-nums';
      const salSpan = document.createElement('span');
      if (job.salary_status === 'Disclosed' && job.salary_monthly_usd !== null) {
        salSpan.className = 'salary-amount';
        salSpan.textContent = formatCurrency(job.salary_monthly_usd);
      } else {
        salSpan.className = 'salary-muted';
        salSpan.textContent = 'Not disclosed';
      }
      tdSalary.appendChild(salSpan);
      tr.appendChild(tdSalary);

      // 7. Date Posted
      const tdDate = document.createElement('td');
      tdDate.className = 'cell-date tabular-nums';
      tdDate.textContent = job.date_posted || '—';
      tr.appendChild(tdDate);

      fragment.appendChild(tr);
    }

    dom.jobsTableBody.textContent = '';
    dom.jobsTableBody.appendChild(fragment);

    dom.paginationInfo.textContent = `Showing ${formatNumber(startIdx + 1)}–${formatNumber(endIdx)} of ${formatNumber(total)} jobs`;
    renderPaginationButtons(appState.currentPage, totalPages);
  }

  function renderPaginationButtons(current, totalPages) {
    const frag = document.createDocumentFragment();

    const createBtn = (label, targetPage, disabled, isCurrent, ariaLabel) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isCurrent ? 'page-btn is-current' : 'page-btn';
      btn.textContent = label;
      btn.disabled = disabled;
      if (ariaLabel) btn.setAttribute('aria-label', ariaLabel);
      if (isCurrent) btn.setAttribute('aria-current', 'page');
      if (!disabled && !isCurrent) {
        btn.addEventListener('click', () => {
          appState.currentPage = targetPage;
          renderTablePage();
        });
      }
      return btn;
    };

    frag.appendChild(createBtn('Prev', current - 1, current <= 1, false, 'Previous page'));

    // Compact page sequence with ellipses
    const pages = [];
    if (totalPages <= 7) {
      for (let p = 1; p <= totalPages; p++) pages.push(p);
    } else {
      pages.push(1);
      if (current > 3) pages.push('…');
      const start = Math.max(2, current - 1);
      const end = Math.min(totalPages - 1, current + 1);
      for (let p = start; p <= end; p++) pages.push(p);
      if (current < totalPages - 2) pages.push('…');
      pages.push(totalPages);
    }

    for (let i = 0; i < pages.length; i++) {
      const item = pages[i];
      if (item === '…') {
        const span = document.createElement('span');
        span.className = 'page-ellipsis';
        span.textContent = '…';
        span.setAttribute('aria-hidden', 'true');
        frag.appendChild(span);
      } else {
        frag.appendChild(createBtn(String(item), item, false, item === current, `Page ${item}`));
      }
    }

    frag.appendChild(createBtn('Next', current + 1, current >= totalPages, false, 'Next page'));

    dom.paginationControls.textContent = '';
    dom.paginationControls.appendChild(frag);
  }

  function csvEscapeCell(value) {
    let str = value == null ? '' : String(value);
    // Neutralize formula injection in spreadsheet software
    if (/^[=+\-@\t\r]/.test(str) && !/^-\d+(\.\d+)?$/.test(str)) {
      str = `'${str}`;
    }
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function downloadFilteredCsv() {
    const rows = appState.sortedJobs;
    if (!rows.length) return;

    const headers = [
      'job_id',
      'title',
      'company',
      'target_country',
      'location',
      'tech_domain',
      'seniority_level',
      'job_type',
      'is_remote',
      'is_emerging_role',
      'salary_monthly_usd',
      'salary_annual_usd',
      'salary_status',
      'date_posted',
      'posted_month',
      'skills',
      'job_url',
    ];

    const lines = [headers.join(',')];

    for (let i = 0; i < rows.length; i++) {
      const j = rows[i];
      const skills = (appState.skillsByJobId.get(j.job_id) || EMPTY_ARRAY).map(formatSkillLabel).join('; ');
      const line = [
        j.job_id,
        j.title,
        j.company,
        j.target_country,
        j.location,
        j.tech_domain,
        j.seniority_level,
        j.job_type,
        j.is_remote ? 'TRUE' : 'FALSE',
        j.is_emerging_role ? 'TRUE' : 'FALSE',
        j.salary_monthly_usd !== null ? j.salary_monthly_usd : '',
        j.salary_annual_usd !== null ? j.salary_annual_usd : '',
        j.salary_status,
        j.date_posted,
        j.posted_month,
        skills,
        j.job_url,
      ]
        .map(csvEscapeCell)
        .join(',');
      lines.push(line);
    }

    // UTF-8 BOM ensures Arabic city/location names open cleanly in Excel
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `arabtech-pulse-filtered-jobs-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // --------------------------------------------------------------------------
  // Event Binding & Lifecycle Initialization
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Theme toggle
    dom.themeToggleBtn.addEventListener('click', () => {
      setTheme(appState.theme === 'dark' ? 'light' : 'dark', true);
    });

    // Respect OS theme changes if the user hasn't manually saved a preference
    if (window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onSystemThemeChange = (e) => {
        try {
          if (!localStorage.getItem(CONFIG.THEME_STORAGE_KEY)) {
            setTheme(e.matches ? 'dark' : 'light', false);
          }
        } catch (_) {
          setTheme(e.matches ? 'dark' : 'light', false);
        }
      };
      if (mq.addEventListener) mq.addEventListener('change', onSystemThemeChange);
    }

    // Manual Sync & Retry
    dom.syncNowBtn.addEventListener('click', () => syncData({ initial: !appState.isLoaded, silent: false }));
    dom.retrySyncBtn.addEventListener('click', () => syncData({ initial: !appState.isLoaded, silent: false }));
    dom.dismissErrorBtn.addEventListener('click', hideErrorBanner);

    // Clicking logo scrolls smoothly to top without reloading page
    dom.brandHomeLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Dropdown slicers
    const selects = [
      dom.filterCountry,
      dom.filterDomain,
      dom.filterSeniority,
      dom.filterRemote,
      dom.filterMonth,
      dom.filterSalary,
    ];
    for (let i = 0; i < selects.length; i++) {
      selects[i].addEventListener('change', (e) => {
        const key = e.target.getAttribute('data-filter-key');
        if (key) setFilter(key, e.target.value);
      });
    }

    // Free-text search with lightweight debounce
    let searchTimer = null;
    dom.filterSearch.addEventListener('input', (e) => {
      const val = e.target.value;
      dom.clearSearchBtn.classList.toggle('hidden', !val);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        setFilter('search', val);
      }, 140);
    });

    dom.clearSearchBtn.addEventListener('click', () => {
      clearTimeout(searchTimer);
      setFilter('search', '');
      dom.filterSearch.focus();
    });

    // Clear all buttons
    dom.clearAllBtn.addEventListener('click', clearAllFilters);
    dom.emptyResetBtn.addEventListener('click', clearAllFilters);

    // Individual chart header clear pills
    Object.values(dom.chartClears).forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-clear-key');
        if (key) setFilter(key, '');
      });
    });

    // Table sorting
    for (let i = 0; i < dom.sortButtons.length; i++) {
      dom.sortButtons[i].addEventListener('click', (e) => {
        const btn = e.currentTarget;
        const col = btn.getAttribute('data-sort-col');
        if (!col) return;
        if (appState.sortCol === col) {
          appState.sortDir = appState.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
          appState.sortCol = col;
          appState.sortDir = col === 'date_posted' || col === 'salary_monthly_usd' ? 'desc' : 'asc';
        }
        appState.currentPage = 1;
        sortAndRenderTable();
      });
    }

    // CSV Download
    dom.exportCsvBtn.addEventListener('click', downloadFilteredCsv);
  }

  function startAutoRefresh() {
    if (appState.refreshTimerId) clearInterval(appState.refreshTimerId);
    appState.refreshTimerId = setInterval(() => {
      syncData({ initial: false, silent: true });
    }, CONFIG.AUTO_REFRESH_MS);
  }

  function init() {
    cacheDom();
    syncThemeButtonUI();
    bindEvents();
    syncData({ initial: true, silent: false });
    startAutoRefresh();
  }

  // Expose safe utility on window for automated verification without polluting global namespace
  window.ArabTechPulse = Object.freeze({
    escapeHtml,
    getState: () => ({
      loaded: appState.isLoaded,
      totalJobs: appState.jobs.length,
      filteredCount: appState.filteredJobs.length,
      theme: appState.theme,
      filters: { ...filterState },
    }),
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
