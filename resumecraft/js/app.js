/**
 * ResumeCraft — Application Controller, Central State & Persistence
 * Coordinates state, localStorage auto-save, JSON backup, mobile toggle, and render().
 */
(function (window) {
  'use strict';

  var STORAGE_KEY = 'resumecraft_state_v1';
  var SAVE_DEBOUNCE_MS = 500;

  var Templates = window.ResumeCraftTemplates;
  var Preview = window.ResumeCraftPreview;
  var Form = window.ResumeCraftForm;

  var saveTimerId = null;

  /**
   * Create a clean empty resume state object.
   * @returns {object}
   */
  function createEmptyState() {
    return {
      template: 'minimalist',
      accentColor: '#1e40af',
      personal: {
        fullName: '',
        jobTitle: '',
        email: '',
        phone: '',
        location: '',
        linkedin: '',
        github: '',
        summary: ''
      },
      education: [],
      experience: [],
      projects: [],
      skills: {
        Languages: [],
        Frameworks: [],
        Tools: [],
        Other: []
      },
      certifications: [],
      achievements: []
    };
  }

  /**
   * Pre-filled fresh-graduate sample profile designed to fit cleanly on 1 A4 page.
   * @returns {object}
   */
  function createSampleState() {
    return {
      template: 'minimalist',
      accentColor: '#1e40af',
      personal: {
        fullName: 'Aarav Sharma',
        jobTitle: 'Junior Software Engineer',
        email: 'aarav.sharma@example.com',
        phone: '+91 98765 43210',
        location: 'Bengaluru, India',
        linkedin: 'linkedin.com/in/aarav-sharma-dev',
        github: 'github.com/aarav-sharma',
        summary: 'Computer Science graduate (2026) with internship experience building full-stack web applications and REST APIs. Proficient in JavaScript, Python, React, and SQL with a strong foundation in data structures, automated testing, and clean software design.'
      },
      education: [
        {
          institution: 'National Institute of Technology, Karnataka',
          degree: 'B.Tech',
          field: 'Computer Science and Engineering',
          start: '2022',
          end: '2026',
          grade: 'CGPA: 8.85 / 10',
          achievements: 'Relevant Coursework: Data Structures, Algorithms, DBMS, Operating Systems, Computer Networks'
        }
      ],
      experience: [
        {
          company: 'Nimbus Cloud Technologies',
          role: 'Software Engineering Intern',
          location: 'Bengaluru, India',
          start: 'May 2025',
          end: 'Aug 2025',
          current: false,
          bullets:
            'Built 6 RESTful API endpoints in Node.js and Express, cutting average dashboard response latency by 28%.\n' +
            'Implemented reusable React data-table components with keyboard navigation and WCAG AA contrast compliance.\n' +
            'Automated 45+ integration test cases using Jest and Supertest, reducing regression bugs during sprint releases.'
        }
      ],
      projects: [
        {
          name: 'CampusTrack — Placement & Event Portal',
          techStack: 'React, Node.js, PostgreSQL, Docker',
          link: 'github.com/aarav-sharma/campustrack',
          bullets:
            'Engineered a role-based portal serving 600+ students with real-time interview slot notifications.\n' +
            'Optimized SQL indexing on application queries, reducing search latency from 420ms to 65ms.'
        },
        {
          name: 'LogPulse — Lightweight API Latency Monitor',
          techStack: 'Python, FastAPI, SQLite, Chart.js',
          link: 'github.com/aarav-sharma/logpulse',
          bullets:
            'Developed an automated health-check worker tracking uptime and p95 response times across 12 services.\n' +
            'Created configurable webhook alerts to flag HTTP 5xx spikes within 15 seconds.'
        }
      ],
      skills: {
        Languages: ['JavaScript (ES6+)', 'Python', 'Java', 'SQL', 'HTML5', 'CSS3'],
        Frameworks: ['React', 'Node.js', 'Express', 'FastAPI', 'Bootstrap 5'],
        Tools: ['Git', 'GitHub Actions', 'Docker', 'PostgreSQL', 'Linux', 'Postman'],
        Other: ['REST APIs', 'Unit Testing', 'Agile / Scrum']
      },
      certifications: [
        {
          name: 'AWS Certified Cloud Practitioner',
          issuer: 'Amazon Web Services',
          date: '2025',
          credential: 'AWS-CCP-2025-8492'
        }
      ],
      achievements: [
        {
          title: 'Smart India Hackathon Finalist',
          details: 'Ranked Top 5 among 240+ regional university teams (2025)'
        },
        {
          title: 'LeetCode & Competitive Programming',
          details: 'Solved 350+ algorithmic problems; Institute Coding Club Mentor'
        }
      ]
    };
  }

  /**
   * Deep-normalize parsed JSON or stored data against expected schema.
   * @param {object} raw
   * @returns {object}
   */
  function normalizeState(raw) {
    var base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;

    base.template = Templates.normalizeTemplate(raw.template);
    base.accentColor = Templates.normalizeAccent(raw.accentColor);

    if (raw.personal && typeof raw.personal === 'object') {
      Object.keys(base.personal).forEach(function (key) {
        if (typeof raw.personal[key] === 'string') {
          base.personal[key] = raw.personal[key];
        }
      });
    }

    ['education', 'experience', 'projects', 'certifications', 'achievements'].forEach(function (sec) {
      if (Array.isArray(raw[sec])) {
        base[sec] = raw[sec].filter(function (item) {
          return item && typeof item === 'object';
        }).map(function (item) {
          return Object.assign({}, item);
        });
      }
    });

    if (raw.skills && typeof raw.skills === 'object') {
      ['Languages', 'Frameworks', 'Tools', 'Other'].forEach(function (grp) {
        if (Array.isArray(raw.skills[grp])) {
          base.skills[grp] = raw.skills[grp].map(function (s) {
            return String(s || '').trim();
          }).filter(Boolean);
        }
      });
    }

    return base;
  }

  // Central application state
  var state = createEmptyState();

  function getState() {
    return state;
  }

  /**
   * Single top-level render() function updating templates, preview, scale, overflow, and ATS score.
   */
  function render() {
    Templates.applyTemplate(state.template, state.accentColor);
    Preview.renderResume(state);
    Preview.updateScaleAndOverflow();
    Preview.renderAtsTips(state);
  }

  /**
   * Update the save indicator badge in the navbar.
   * @param {'saving'|'saved'|'error'} status
   */
  function setSaveStatus(status) {
    var badge = document.getElementById('save-status');
    if (!badge) return;

    if (status === 'saving') {
      badge.innerHTML = '<i class="bi bi-arrow-repeat text-primary me-1" aria-hidden="true"></i>Saving...';
    } else if (status === 'error') {
      badge.innerHTML = '<i class="bi bi-exclamation-circle text-danger me-1" aria-hidden="true"></i>Storage unavailable';
    } else {
      badge.innerHTML = '<i class="bi bi-check2-circle text-success me-1" aria-hidden="true"></i>Saved';
    }
  }

  /**
   * Persist state immediately to localStorage.
   */
  function persistNow() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setSaveStatus('saved');
    } catch (e) {
      setSaveStatus('error');
    }
  }

  /**
   * Debounced localStorage save (500ms).
   */
  function scheduleSave() {
    setSaveStatus('saving');
    if (saveTimerId) {
      window.clearTimeout(saveTimerId);
    }
    saveTimerId = window.setTimeout(function () {
      saveTimerId = null;
      persistNow();
    }, SAVE_DEBOUNCE_MS);
  }

  /**
   * Called on every user edit from form.js.
   */
  function handleStateChange() {
    render();
    scheduleSave();
  }

  /**
   * Show accessible Bootstrap toast notification.
   * @param {string} message
   * @param {'success'|'danger'|'info'} [variant]
   */
  function showToast(message, variant) {
    var container = document.getElementById('status-toast-container');
    if (!container || !window.bootstrap) return;

    var bgClass = variant === 'danger' ? 'text-bg-danger' : (variant === 'success' ? 'text-bg-success' : 'text-bg-dark');
    var toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center border-0 ' + bgClass;
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML =
      '<div class="d-flex">' +
      '<div class="toast-body small">' + Preview.escapeHtml(message) + '</div>' +
      '<button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>' +
      '</div>';

    container.appendChild(toastEl);
    var toast = new window.bootstrap.Toast(toastEl, { delay: 3000 });
    toastEl.addEventListener('hidden.bs.toast', function () {
      toastEl.remove();
    });
    toast.show();
  }

  /**
   * Load initial state from localStorage or pre-fill fresh-graduate sample data,
   * and apply ?template=<name> query parameter if provided.
   */
  function loadInitialState() {
    var loaded = null;
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        loaded = normalizeState(JSON.parse(raw));
      }
    } catch (e) {
      loaded = null;
    }

    state = loaded || createSampleState();

    // Respect ?template=<name> query string when arriving from index.html gallery
    var params = new URLSearchParams(window.location.search);
    var requestedTemplate = params.get('template');
    if (requestedTemplate && Templates.VALID_TEMPLATES.indexOf(requestedTemplate.toLowerCase()) !== -1) {
      state.template = Templates.normalizeTemplate(requestedTemplate);
    }

    // Ensure initial sample or query template is saved cleanly
    persistNow();
  }

  /**
   * Wire up mobile Editor/Preview view switcher.
   */
  function initMobileToggle() {
    var btnForm = document.getElementById('mobile-view-form');
    var btnPreview = document.getElementById('mobile-view-preview');
    var formPane = document.getElementById('builder-form-pane');
    var previewPane = document.getElementById('builder-preview-pane');

    if (!btnForm || !btnPreview || !formPane || !previewPane) return;

    function setMobileMode(mode) {
      var showPreview = mode === 'preview';

      btnForm.classList.toggle('active', !showPreview);
      btnForm.classList.toggle('btn-primary', !showPreview);
      btnForm.classList.toggle('btn-outline-primary', showPreview);
      btnForm.setAttribute('aria-pressed', !showPreview ? 'true' : 'false');

      btnPreview.classList.toggle('active', showPreview);
      btnPreview.classList.toggle('btn-primary', showPreview);
      btnPreview.classList.toggle('btn-outline-primary', !showPreview);
      btnPreview.setAttribute('aria-pressed', showPreview ? 'true' : 'false');

      if (showPreview) {
        formPane.classList.add('d-none', 'd-lg-block');
        previewPane.classList.remove('d-none');
        window.requestAnimationFrame(function () {
          Preview.updateScaleAndOverflow();
        });
      } else {
        formPane.classList.remove('d-none', 'd-lg-block');
        previewPane.classList.add('d-none', 'd-lg-block');
      }
    }

    btnForm.addEventListener('click', function () { setMobileMode('form'); });
    btnPreview.addEventListener('click', function () { setMobileMode('preview'); });
  }

  /**
   * Wire up Export JSON, Import JSON, Load Sample, Clear All, and Print modal.
   */
  function initUtilities() {
    var btnLoadSample = document.getElementById('btn-load-sample');
    var btnExportJson = document.getElementById('btn-export-json');
    var btnImportJson = document.getElementById('btn-import-json');
    var importInput = document.getElementById('import-json-input');
    var btnConfirmClear = document.getElementById('btn-confirm-clear');
    var btnConfirmPrint = document.getElementById('btn-confirm-print');

    if (btnLoadSample) {
      btnLoadSample.addEventListener('click', function () {
        var currentTemplate = state.template;
        var currentAccent = state.accentColor;
        state = createSampleState();
        state.template = currentTemplate;
        state.accentColor = currentAccent;
        Form.syncAll();
        render();
        persistNow();
        showToast('Fresh-graduate sample data loaded.', 'success');
      });
    }

    if (btnExportJson) {
      btnExportJson.addEventListener('click', function () {
        var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'resumecraft-backup.json';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        showToast('Resume JSON backup downloaded.', 'info');
      });
    }

    if (btnImportJson && importInput) {
      btnImportJson.addEventListener('click', function () {
        importInput.value = '';
        importInput.click();
      });

      importInput.addEventListener('change', function (event) {
        var file = event.target.files && event.target.files[0];
        if (!file) return;

        var reader = new FileReader();
        reader.onload = function (loadEvent) {
          try {
            var parsed = JSON.parse(String(loadEvent.target.result || ''));
            if (!parsed || typeof parsed !== 'object' || !parsed.personal) {
              throw new Error('Invalid resume JSON structure');
            }
            state = normalizeState(parsed);
            Form.syncAll();
            render();
            persistNow();
            showToast('Resume imported successfully.', 'success');
          } catch (err) {
            showToast('Could not import file: invalid ResumeCraft JSON.', 'danger');
          }
        };
        reader.readAsText(file);
      });
    }

    if (btnConfirmClear) {
      btnConfirmClear.addEventListener('click', function () {
        var currentTemplate = state.template;
        var currentAccent = state.accentColor;
        state = createEmptyState();
        state.template = currentTemplate;
        state.accentColor = currentAccent;
        Form.syncAll();
        render();
        persistNow();

        var modalEl = document.getElementById('clearConfirmModal');
        if (modalEl && window.bootstrap) {
          var modalInstance = window.bootstrap.Modal.getInstance(modalEl);
          if (modalInstance) modalInstance.hide();
        }
        showToast('All resume fields cleared.', 'info');
      });
    }

    if (btnConfirmPrint) {
      btnConfirmPrint.addEventListener('click', function () {
        var modalEl = document.getElementById('printTipModal');
        if (modalEl && window.bootstrap) {
          var modalInstance = window.bootstrap.Modal.getInstance(modalEl) || new window.bootstrap.Modal(modalEl);
          modalEl.addEventListener('hidden.bs.modal', function onHidden() {
            window.print();
          }, { once: true });
          modalInstance.hide();
        } else {
          window.print();
        }
      });
    }
  }

  /**
   * Observe preview pane resizing so A4 preview always fits smoothly.
   */
  function initResponsivePreview() {
    var previewPane = document.getElementById('builder-preview-pane');
    if (previewPane && typeof window.ResizeObserver === 'function') {
      var observer = new window.ResizeObserver(function () {
        Preview.updateScaleAndOverflow();
      });
      observer.observe(previewPane);
    } else {
      window.addEventListener('resize', function () {
        Preview.updateScaleAndOverflow();
      });
    }
  }

  /**
   * Application bootstrap.
   */
  function init() {
    loadInitialState();

    Form.init(getState, handleStateChange);
    Templates.init(
      function (nextTemplate) {
        state.template = nextTemplate;
        handleStateChange();
      },
      function (nextAccent) {
        state.accentColor = nextAccent;
        handleStateChange();
      }
    );

    initMobileToggle();
    initUtilities();
    initResponsivePreview();

    Form.syncAll();
    render();
  }

  window.ResumeCraft = {
    init: init,
    getState: getState,
    render: render,
    scheduleSave: scheduleSave,
    createSampleState: createSampleState
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
