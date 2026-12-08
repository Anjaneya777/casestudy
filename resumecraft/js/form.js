/**
 * ResumeCraft — Form Handling, Repeatable Entries & Skill Tag Input
 * Keeps form DOM accessible and updates central state on every input event.
 */
(function (window) {
  'use strict';

  var escapeHtml = function (v) {
    return window.ResumeCraftPreview.escapeHtml(v);
  };

  var SKILL_GROUPS = ['Languages', 'Frameworks', 'Tools', 'Other'];

  var DEFAULT_ENTRY_TEMPLATES = {
    education: function () {
      return { institution: '', degree: '', field: '', start: '', end: '', grade: '', achievements: '' };
    },
    experience: function () {
      return { company: '', role: '', location: '', start: '', end: '', current: false, bullets: '' };
    },
    projects: function () {
      return { name: '', techStack: '', link: '', bullets: '' };
    },
    certifications: function () {
      return { name: '', issuer: '', date: '', credential: '' };
    },
    achievements: function () {
      return { title: '', details: '' };
    }
  };

  var SECTION_CONTAINERS = {
    education: 'education-list',
    experience: 'experience-list',
    projects: 'projects-list',
    certifications: 'certifications-list',
    achievements: 'achievements-list'
  };

  var _getState = null;
  var _onStateChange = null;

  /**
   * Build header toolbar for a repeatable entry card (title + move up/down + remove).
   */
  function buildCardHeader(sectionKey, label, index, total) {
    var upDisabled = index === 0 ? ' disabled' : '';
    var downDisabled = index === total - 1 ? ' disabled' : '';
    return (
      '<div class="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom">' +
      '<span class="small fw-semibold text-secondary">' + escapeHtml(label) + ' #' + (index + 1) + '</span>' +
      '<div class="btn-group btn-group-sm" role="group" aria-label="' + escapeHtml(label) + ' entry actions">' +
      '<button type="button" class="btn btn-outline-secondary btn-icon-sm" data-action="move-up" data-section="' + sectionKey + '" data-index="' + index + '" aria-label="Move ' + escapeHtml(label) + ' ' + (index + 1) + ' up"' + upDisabled + '>' +
      '<i class="bi bi-arrow-up" aria-hidden="true"></i>' +
      '</button>' +
      '<button type="button" class="btn btn-outline-secondary btn-icon-sm" data-action="move-down" data-section="' + sectionKey + '" data-index="' + index + '" aria-label="Move ' + escapeHtml(label) + ' ' + (index + 1) + ' down"' + downDisabled + '>' +
      '<i class="bi bi-arrow-down" aria-hidden="true"></i>' +
      '</button>' +
      '<button type="button" class="btn btn-outline-danger btn-icon-sm" data-action="remove" data-section="' + sectionKey + '" data-index="' + index + '" aria-label="Remove ' + escapeHtml(label) + ' ' + (index + 1) + '">' +
      '<i class="bi bi-trash3" aria-hidden="true"></i>' +
      '</button>' +
      '</div>' +
      '</div>'
    );
  }

  function renderEducationCard(item, index, total) {
    var prefix = 'edu-' + index + '-';
    return (
      '<div class="entry-card" data-index="' + index + '">' +
      buildCardHeader('education', 'Education', index, total) +
      '<div class="row g-2">' +
      '<div class="col-12">' +
      '<label for="' + prefix + 'institution" class="form-label">Institution</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'institution" data-field="institution" value="' + escapeHtml(item.institution) + '" placeholder="e.g., National Institute of Technology">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'degree" class="form-label">Degree</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'degree" data-field="degree" value="' + escapeHtml(item.degree) + '" placeholder="e.g., B.Tech">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'field" class="form-label">Field of Study</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'field" data-field="field" value="' + escapeHtml(item.field) + '" placeholder="e.g., Computer Science">' +
      '</div>' +
      '<div class="col-sm-4">' +
      '<label for="' + prefix + 'start" class="form-label">Start</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'start" data-field="start" value="' + escapeHtml(item.start) + '" placeholder="2022">' +
      '</div>' +
      '<div class="col-sm-4">' +
      '<label for="' + prefix + 'end" class="form-label">End</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'end" data-field="end" value="' + escapeHtml(item.end) + '" placeholder="2026">' +
      '</div>' +
      '<div class="col-sm-4">' +
      '<label for="' + prefix + 'grade" class="form-label">CGPA / %</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'grade" data-field="grade" value="' + escapeHtml(item.grade) + '" placeholder="8.9 / 10">' +
      '</div>' +
      '<div class="col-12">' +
      '<label for="' + prefix + 'achievements" class="form-label">Coursework / Honors (Optional)</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'achievements" data-field="achievements" value="' + escapeHtml(item.achievements) + '" placeholder="e.g., Dean\'s List, Data Structures, Operating Systems">' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderExperienceCard(item, index, total) {
    var prefix = 'exp-' + index + '-';
    var isCurrent = Boolean(item.current);
    return (
      '<div class="entry-card" data-index="' + index + '">' +
      buildCardHeader('experience', 'Experience', index, total) +
      '<div class="row g-2">' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'company" class="form-label">Company / Organization</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'company" data-field="company" value="' + escapeHtml(item.company) + '" placeholder="e.g., Acme Cloud Labs">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'role" class="form-label">Role / Title</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'role" data-field="role" value="' + escapeHtml(item.role) + '" placeholder="e.g., Software Engineering Intern">' +
      '</div>' +
      '<div class="col-sm-4">' +
      '<label for="' + prefix + 'location" class="form-label">Location</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'location" data-field="location" value="' + escapeHtml(item.location) + '" placeholder="Remote / City">' +
      '</div>' +
      '<div class="col-sm-4">' +
      '<label for="' + prefix + 'start" class="form-label">Start</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'start" data-field="start" value="' + escapeHtml(item.start) + '" placeholder="May 2025">' +
      '</div>' +
      '<div class="col-sm-4">' +
      '<label for="' + prefix + 'end" class="form-label">End</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'end" data-field="end" value="' + escapeHtml(isCurrent ? 'Present' : item.end) + '" placeholder="Aug 2025"' + (isCurrent ? ' disabled' : '') + '>' +
      '</div>' +
      '<div class="col-12">' +
      '<div class="form-check">' +
      '<input class="form-check-input" type="checkbox" id="' + prefix + 'current" data-field="current"' + (isCurrent ? ' checked' : '') + '>' +
      '<label class="form-check-label small" for="' + prefix + 'current">Currently working here</label>' +
      '</div>' +
      '</div>' +
      '<div class="col-12">' +
      '<label for="' + prefix + 'bullets" class="form-label">Impact Bullets (one per line, start with action verbs)</label>' +
      '<textarea class="form-control form-control-sm" id="' + prefix + 'bullets" data-field="bullets" rows="3" placeholder="Built REST API endpoints reducing latency by 28%&#10;Automated integration tests covering 40+ edge cases">' + escapeHtml(item.bullets) + '</textarea>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderProjectCard(item, index, total) {
    var prefix = 'proj-' + index + '-';
    return (
      '<div class="entry-card" data-index="' + index + '">' +
      buildCardHeader('projects', 'Project', index, total) +
      '<div class="row g-2">' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'name" class="form-label">Project Name</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'name" data-field="name" value="' + escapeHtml(item.name) + '" placeholder="e.g., CampusTrack API">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'techStack" class="form-label">Tech Stack</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'techStack" data-field="techStack" value="' + escapeHtml(item.techStack) + '" placeholder="e.g., Node.js, PostgreSQL, Docker">' +
      '</div>' +
      '<div class="col-12">' +
      '<label for="' + prefix + 'link" class="form-label">Project / Repo Link</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'link" data-field="link" value="' + escapeHtml(item.link) + '" placeholder="github.com/username/project">' +
      '</div>' +
      '<div class="col-12">' +
      '<label for="' + prefix + 'bullets" class="form-label">Description Bullets (one per line)</label>' +
      '<textarea class="form-control form-control-sm" id="' + prefix + 'bullets" data-field="bullets" rows="3" placeholder="Engineered a real-time notification service for 500+ student users">' + escapeHtml(item.bullets) + '</textarea>' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderCertificationCard(item, index, total) {
    var prefix = 'cert-' + index + '-';
    return (
      '<div class="entry-card" data-index="' + index + '">' +
      buildCardHeader('certifications', 'Certification', index, total) +
      '<div class="row g-2">' +
      '<div class="col-sm-7">' +
      '<label for="' + prefix + 'name" class="form-label">Certification Name</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'name" data-field="name" value="' + escapeHtml(item.name) + '" placeholder="e.g., AWS Certified Cloud Practitioner">' +
      '</div>' +
      '<div class="col-sm-5">' +
      '<label for="' + prefix + 'date" class="form-label">Date / Year</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'date" data-field="date" value="' + escapeHtml(item.date) + '" placeholder="2025">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'issuer" class="form-label">Issuing Organization</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'issuer" data-field="issuer" value="' + escapeHtml(item.issuer) + '" placeholder="e.g., Amazon Web Services">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'credential" class="form-label">Credential Link or ID</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'credential" data-field="credential" value="' + escapeHtml(item.credential) + '" placeholder="URL or Credential ID">' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function renderAchievementCard(item, index, total) {
    var prefix = 'ach-' + index + '-';
    return (
      '<div class="entry-card" data-index="' + index + '">' +
      buildCardHeader('achievements', 'Achievement', index, total) +
      '<div class="row g-2">' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'title" class="form-label">Achievement Title</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'title" data-field="title" value="' + escapeHtml(item.title) + '" placeholder="e.g., Smart India Hackathon Finalist">' +
      '</div>' +
      '<div class="col-sm-6">' +
      '<label for="' + prefix + 'details" class="form-label">Details / Year</label>' +
      '<input type="text" class="form-control form-control-sm" id="' + prefix + 'details" data-field="details" value="' + escapeHtml(item.details) + '" placeholder="e.g., Top 5 out of 250 teams (2025)">' +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  var CARD_RENDERERS = {
    education: renderEducationCard,
    experience: renderExperienceCard,
    projects: renderProjectCard,
    certifications: renderCertificationCard,
    achievements: renderAchievementCard
  };

  /**
   * Render a repeatable section's form cards into its DOM container.
   * @param {string} sectionKey
   */
  function renderSectionList(sectionKey) {
    var state = _getState();
    var containerId = SECTION_CONTAINERS[sectionKey];
    var container = document.getElementById(containerId);
    if (!container) return;

    var items = state[sectionKey] || [];
    if (!items.length) {
      container.innerHTML = '<p class="text-secondary small mb-0 fst-italic">No entries yet. Click the button below to add one.</p>';
      return;
    }

    var renderer = CARD_RENDERERS[sectionKey];
    container.innerHTML = items.map(function (item, idx) {
      return renderer(item, idx, items.length);
    }).join('');
  }

  /**
   * Render grouped skill chips with remove buttons.
   */
  function renderSkillsGroups() {
    var state = _getState();
    var container = document.getElementById('skills-groups-container');
    if (!container) return;

    var skills = state.skills || {};
    var anySkills = SKILL_GROUPS.some(function (grp) {
      return Array.isArray(skills[grp]) && skills[grp].length > 0;
    });

    if (!anySkills) {
      container.innerHTML = '<p class="text-secondary small mb-0 fst-italic">No skills added yet. Choose a category, type a skill, and press Enter or comma.</p>';
      return;
    }

    container.innerHTML = SKILL_GROUPS.map(function (group) {
      var list = Array.isArray(skills[group]) ? skills[group] : [];
      if (!list.length) return '';

      var chipsHtml = list.map(function (skill, idx) {
        return (
          '<span class="skill-chip">' +
          '<span>' + escapeHtml(skill) + '</span>' +
          '<button type="button" class="skill-chip-remove" data-action="remove-skill" data-group="' + escapeHtml(group) + '" data-index="' + idx + '" aria-label="Remove ' + escapeHtml(skill) + ' from ' + escapeHtml(group) + '">' +
          '<span aria-hidden="true">&times;</span>' +
          '</button>' +
          '</span>'
        );
      }).join('');

      return (
        '<div>' +
        '<div class="small fw-semibold text-secondary mb-1">' + escapeHtml(group) + '</div>' +
        '<div class="skill-tag-list">' + chipsHtml + '</div>' +
        '</div>'
      );
    }).join('');
  }

  /**
   * Update the summary character counter badge.
   */
  function updateSummaryCounter() {
    var state = _getState();
    var counter = document.getElementById('summary-char-count');
    if (!counter) return;

    var len = String((state.personal && state.personal.summary) || '').length;
    counter.textContent = len + ' / 600 chars';
    counter.className = 'small ' + (len > 600 ? 'text-danger fw-semibold' : 'text-secondary');
  }

  /**
   * Synchronize all personal inputs and dynamic lists from central state.
   */
  function syncAll() {
    var state = _getState();
    var personalInputs = document.querySelectorAll('[data-personal]');
    personalInputs.forEach(function (el) {
      var key = el.getAttribute('data-personal');
      el.value = (state.personal && state.personal[key]) ? state.personal[key] : '';
    });

    updateSummaryCounter();

    Object.keys(SECTION_CONTAINERS).forEach(function (sectionKey) {
      renderSectionList(sectionKey);
    });

    renderSkillsGroups();
  }

  /**
   * Add one or more comma-separated skills to the selected skill group.
   */
  function addSkillsFromInput() {
    var input = document.getElementById('skill-input');
    var groupSelect = document.getElementById('skill-group-select');
    if (!input || !groupSelect) return;

    var raw = input.value;
    var parts = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!parts.length) {
      input.value = '';
      return;
    }

    var state = _getState();
    var group = SKILL_GROUPS.indexOf(groupSelect.value) !== -1 ? groupSelect.value : 'Other';
    if (!Array.isArray(state.skills[group])) {
      state.skills[group] = [];
    }

    var existingLower = new Set(state.skills[group].map(function (s) { return s.toLowerCase(); }));
    var added = false;
    parts.forEach(function (skill) {
      if (!existingLower.has(skill.toLowerCase())) {
        state.skills[group].push(skill);
        existingLower.add(skill.toLowerCase());
        added = true;
      }
    });

    input.value = '';
    if (added) {
      renderSkillsGroups();
      _onStateChange();
    }
  }

  /**
   * Bind all form events cleanly using event delegation.
   */
  function init(getStateFn, onStateChangeFn) {
    _getState = getStateFn;
    _onStateChange = onStateChangeFn;

    // Personal Info live input
    var personalSection = document.getElementById('collapsePersonal');
    if (personalSection) {
      personalSection.addEventListener('input', function (event) {
        var target = event.target;
        var key = target.getAttribute('data-personal');
        if (!key) return;
        _getState().personal[key] = target.value;
        if (key === 'summary') {
          updateSummaryCounter();
        }
        _onStateChange();
      });
    }

    // Repeatable section input/change + reorder/remove actions
    Object.keys(SECTION_CONTAINERS).forEach(function (sectionKey) {
      var container = document.getElementById(SECTION_CONTAINERS[sectionKey]);
      if (!container) return;

      container.addEventListener('input', function (event) {
        var target = event.target;
        var field = target.getAttribute('data-field');
        if (!field || target.type === 'checkbox') return;

        var card = target.closest('.entry-card');
        if (!card) return;
        var idx = parseInt(card.getAttribute('data-index'), 10);
        var list = _getState()[sectionKey];
        if (!list || !list[idx]) return;

        list[idx][field] = target.value;
        _onStateChange();
      });

      container.addEventListener('change', function (event) {
        var target = event.target;
        var field = target.getAttribute('data-field');
        if (!field || target.type !== 'checkbox') return;

        var card = target.closest('.entry-card');
        if (!card) return;
        var idx = parseInt(card.getAttribute('data-index'), 10);
        var list = _getState()[sectionKey];
        if (!list || !list[idx]) return;

        list[idx][field] = target.checked;
        if (sectionKey === 'experience' && field === 'current') {
          var endInput = card.querySelector('[data-field="end"]');
          if (endInput) {
            endInput.disabled = target.checked;
            endInput.value = target.checked ? 'Present' : (list[idx].end || '');
          }
        }
        _onStateChange();
      });

      container.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-action]');
        if (!btn) return;

        var action = btn.getAttribute('data-action');
        var idx = parseInt(btn.getAttribute('data-index'), 10);
        var list = _getState()[sectionKey];
        if (!list || isNaN(idx)) return;

        if (action === 'remove') {
          list.splice(idx, 1);
        } else if (action === 'move-up' && idx > 0) {
          var prev = list[idx - 1];
          list[idx - 1] = list[idx];
          list[idx] = prev;
        } else if (action === 'move-down' && idx < list.length - 1) {
          var next = list[idx + 1];
          list[idx + 1] = list[idx];
          list[idx] = next;
        } else {
          return;
        }

        renderSectionList(sectionKey);
        _onStateChange();
      });
    });

    // Add buttons for repeatable sections
    var addButtonBindings = [
      { id: 'add-education-btn', key: 'education' },
      { id: 'add-experience-btn', key: 'experience' },
      { id: 'add-project-btn', key: 'projects' },
      { id: 'add-certification-btn', key: 'certifications' },
      { id: 'add-achievement-btn', key: 'achievements' }
    ];

    addButtonBindings.forEach(function (binding) {
      var btn = document.getElementById(binding.id);
      if (!btn) return;
      btn.addEventListener('click', function () {
        var state = _getState();
        state[binding.key].push(DEFAULT_ENTRY_TEMPLATES[binding.key]());
        renderSectionList(binding.key);
        _onStateChange();

        // Focus first input of the newly created entry for keyboard flow
        var container = document.getElementById(SECTION_CONTAINERS[binding.key]);
        if (container) {
          var cards = container.querySelectorAll('.entry-card');
          var lastCard = cards[cards.length - 1];
          var firstInput = lastCard && lastCard.querySelector('input, textarea');
          if (firstInput) firstInput.focus();
        }
      });
    });

    // Skills tag input (Enter or comma)
    var skillInput = document.getElementById('skill-input');
    var addSkillBtn = document.getElementById('add-skill-btn');
    var skillsContainer = document.getElementById('skills-groups-container');

    if (skillInput) {
      skillInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ',') {
          event.preventDefault();
          addSkillsFromInput();
        }
      });

      skillInput.addEventListener('input', function () {
        if (skillInput.value.indexOf(',') !== -1) {
          addSkillsFromInput();
        }
      });
    }

    if (addSkillBtn) {
      addSkillBtn.addEventListener('click', function () {
        addSkillsFromInput();
        if (skillInput) skillInput.focus();
      });
    }

    if (skillsContainer) {
      skillsContainer.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-action="remove-skill"]');
        if (!btn) return;

        var group = btn.getAttribute('data-group');
        var idx = parseInt(btn.getAttribute('data-index'), 10);
        var skills = _getState().skills;
        if (!skills[group] || isNaN(idx)) return;

        skills[group].splice(idx, 1);
        renderSkillsGroups();
        _onStateChange();
      });
    }
  }

  window.ResumeCraftForm = {
    init: init,
    syncAll: syncAll,
    renderSectionList: renderSectionList,
    renderSkillsGroups: renderSkillsGroups,
    updateSummaryCounter: updateSummaryCounter
  };
})(window);
