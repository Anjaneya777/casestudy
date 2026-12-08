/**
 * ResumeCraft — Live Resume Renderer, A4 Scaling, Overflow Detection & ATS Scoring
 * Uses strict HTML escaping and single-column semantic markup for ATS compatibility.
 */
(function (window) {
  'use strict';

  var ACTION_VERBS = [
    'accelerated', 'achieved', 'architected', 'automated', 'analyzed', 'authored',
    'built', 'collaborated', 'completed', 'configured', 'constructed', 'coordinated',
    'created', 'decreased', 'delivered', 'deployed', 'designed', 'developed',
    'devised', 'diagnosed', 'documented', 'drove', 'eliminated', 'engineered',
    'enhanced', 'established', 'evaluated', 'executed', 'expanded', 'expedited',
    'facilitated', 'formulated', 'founded', 'generated', 'guided', 'headed',
    'identified', 'implemented', 'improved', 'increased', 'initiated', 'integrated',
    'launched', 'led', 'maintained', 'managed', 'mentored', 'migrated', 'modeled',
    'modernized', 'monitored', 'negotiated', 'operated', 'optimized', 'orchestrated',
    'organized', 'oversaw', 'performed', 'pioneered', 'planned', 'prepared',
    'presented', 'produced', 'programmed', 'proposed', 'published', 'rebuilt',
    'reduced', 'refactored', 'remediated', 'replaced', 'researched', 'resolved',
    'restructured', 'revamped', 'reviewed', 'scaled', 'secured', 'shipped',
    'simplified', 'solved', 'spearheaded', 'standardized', 'streamlined',
    'strengthened', 'structured', 'supported', 'tested', 'trained', 'transformed',
    'troubleshot', 'unified', 'upgraded', 'validated', 'verified', 'wrote'
  ];

  var ACTION_VERB_SET = new Set(ACTION_VERBS);

  /**
   * Escape HTML special characters to prevent XSS in rendered preview.
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Sanitize URLs so only http/https links are clickable; reject dangerous schemes.
   * @param {string} rawUrl
   * @returns {{ href: string, label: string } | null}
   */
  function sanitizeUrl(rawUrl) {
    var trimmed = String(rawUrl || '').trim();
    if (!trimmed) return null;

    var lower = trimmed.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
      return null;
    }

    var href = /^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed;
    try {
      var parsed = new URL(href);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return null;
      }
      return {
        href: parsed.href,
        label: trimmed.replace(/^https?:\/\//i, '')
      };
    } catch (e) {
      return null;
    }
  }

  /**
   * Split multiline bullet textarea into clean non-empty bullet strings.
   * @param {string} text
   * @returns {string[]}
   */
  function parseBullets(text) {
    return String(text || '')
      .split(/\r?\n/)
      .map(function (line) {
        return line.replace(/^[\s•\-*]+/, '').trim();
      })
      .filter(Boolean);
  }

  /**
   * Format start/end date pair cleanly.
   * @param {string} start
   * @param {string} end
   * @param {boolean} [isCurrent]
   * @returns {string}
   */
  function formatDateRange(start, end, isCurrent) {
    var s = String(start || '').trim();
    var e = isCurrent ? 'Present' : String(end || '').trim();
    if (s && e) return s + ' – ' + e;
    return s || e;
  }

  /**
   * Render semantic header from personal info.
   * @param {object} personal
   * @returns {string}
   */
  function renderHeader(personal) {
    var p = personal || {};
    var fullName = String(p.fullName || '').trim();
    var jobTitle = String(p.jobTitle || '').trim();

    var contactParts = [];
    if (String(p.location || '').trim()) {
      contactParts.push(escapeHtml(p.location.trim()));
    }
    if (String(p.email || '').trim()) {
      var emailClean = p.email.trim();
      contactParts.push('<a href="mailto:' + escapeHtml(emailClean) + '">' + escapeHtml(emailClean) + '</a>');
    }
    if (String(p.phone || '').trim()) {
      contactParts.push(escapeHtml(p.phone.trim()));
    }

    var linkedinLink = sanitizeUrl(p.linkedin);
    if (linkedinLink) {
      contactParts.push('<a href="' + escapeHtml(linkedinLink.href) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(linkedinLink.label) + '</a>');
    }

    var githubLink = sanitizeUrl(p.github);
    if (githubLink) {
      contactParts.push('<a href="' + escapeHtml(githubLink.href) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(githubLink.label) + '</a>');
    }

    if (!fullName && !jobTitle && contactParts.length === 0) {
      return '';
    }

    return (
      '<header class="resume-header">' +
      (fullName ? '<h1 class="resume-name">' + escapeHtml(fullName) + '</h1>' : '') +
      (jobTitle ? '<p class="resume-title">' + escapeHtml(jobTitle) + '</p>' : '') +
      (contactParts.length ? '<p class="resume-contact">' + contactParts.join(' | ') + '</p>' : '') +
      '</header>'
    );
  }

  function renderSummarySection(summary) {
    var text = String(summary || '').trim();
    if (!text) return '';
    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Summary</h2>' +
      '<p class="resume-summary">' + escapeHtml(text) + '</p>' +
      '</section>'
    );
  }

  function renderEducationSection(items) {
    var valid = (items || []).filter(function (item) {
      return (
        String(item.institution || '').trim() ||
        String(item.degree || '').trim() ||
        String(item.field || '').trim() ||
        String(item.grade || '').trim() ||
        String(item.achievements || '').trim()
      );
    });
    if (!valid.length) return '';

    var entriesHtml = valid.map(function (item) {
      var institution = String(item.institution || '').trim();
      var degree = String(item.degree || '').trim();
      var field = String(item.field || '').trim();
      var dateRange = formatDateRange(item.start, item.end, false);
      var grade = String(item.grade || '').trim();
      var achievements = String(item.achievements || '').trim();

      var degreeLine = [degree, field].filter(Boolean).join(' in ');

      return (
        '<article class="resume-entry">' +
        '<div class="resume-entry-top">' +
        '<span class="resume-entry-primary">' + escapeHtml(institution || degreeLine) + '</span>' +
        (dateRange ? '<span class="resume-entry-meta">' + escapeHtml(dateRange) + '</span>' : '') +
        '</div>' +
        ((institution && degreeLine) || grade
          ? '<div class="resume-entry-sub">' +
            '<span>' + escapeHtml(institution ? degreeLine : '') + '</span>' +
            (grade ? '<span class="resume-entry-meta">' + escapeHtml(grade) + '</span>' : '') +
            '</div>'
          : '') +
        (achievements ? '<p class="resume-entry-note">' + escapeHtml(achievements) + '</p>' : '') +
        '</article>'
      );
    }).join('');

    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Education</h2>' +
      entriesHtml +
      '</section>'
    );
  }

  function renderExperienceSection(items) {
    var valid = (items || []).filter(function (item) {
      return (
        String(item.company || '').trim() ||
        String(item.role || '').trim() ||
        parseBullets(item.bullets).length > 0
      );
    });
    if (!valid.length) return '';

    var entriesHtml = valid.map(function (item) {
      var role = String(item.role || '').trim();
      var company = String(item.company || '').trim();
      var location = String(item.location || '').trim();
      var dateRange = formatDateRange(item.start, item.end, Boolean(item.current));
      var bullets = parseBullets(item.bullets);

      var bulletsHtml = bullets.length
        ? '<ul class="resume-bullets">' +
          bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') +
          '</ul>'
        : '';

      return (
        '<article class="resume-entry">' +
        '<div class="resume-entry-top">' +
        '<span class="resume-entry-primary">' + escapeHtml(role || company) + '</span>' +
        (dateRange ? '<span class="resume-entry-meta">' + escapeHtml(dateRange) + '</span>' : '') +
        '</div>' +
        ((role && company) || location
          ? '<div class="resume-entry-sub">' +
            '<span>' + escapeHtml(role ? company : '') + '</span>' +
            (location ? '<span class="resume-entry-meta">' + escapeHtml(location) + '</span>' : '') +
            '</div>'
          : '') +
        bulletsHtml +
        '</article>'
      );
    }).join('');

    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Experience</h2>' +
      entriesHtml +
      '</section>'
    );
  }

  function renderProjectsSection(items) {
    var valid = (items || []).filter(function (item) {
      return (
        String(item.name || '').trim() ||
        String(item.techStack || '').trim() ||
        parseBullets(item.bullets).length > 0
      );
    });
    if (!valid.length) return '';

    var entriesHtml = valid.map(function (item) {
      var name = String(item.name || '').trim();
      var techStack = String(item.techStack || '').trim();
      var linkObj = sanitizeUrl(item.link);
      var bullets = parseBullets(item.bullets);

      var bulletsHtml = bullets.length
        ? '<ul class="resume-bullets">' +
          bullets.map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('') +
          '</ul>'
        : '';

      return (
        '<article class="resume-entry">' +
        '<div class="resume-entry-top">' +
        '<span class="resume-entry-primary">' + escapeHtml(name || 'Project') + '</span>' +
        (linkObj
          ? '<a class="resume-entry-link" href="' + escapeHtml(linkObj.href) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(linkObj.label) + '</a>'
          : '') +
        '</div>' +
        (techStack ? '<div class="resume-entry-sub"><span>' + escapeHtml(techStack) + '</span></div>' : '') +
        bulletsHtml +
        '</article>'
      );
    }).join('');

    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Projects</h2>' +
      entriesHtml +
      '</section>'
    );
  }

  function renderSkillsSection(skills) {
    var groups = [
      { key: 'Languages', label: 'Languages' },
      { key: 'Frameworks', label: 'Frameworks' },
      { key: 'Tools', label: 'Tools' },
      { key: 'Other', label: 'Other' }
    ];

    var lines = [];
    groups.forEach(function (group) {
      var list = (skills && Array.isArray(skills[group.key])) ? skills[group.key] : [];
      var cleaned = list.map(function (s) { return String(s || '').trim(); }).filter(Boolean);
      if (cleaned.length) {
        lines.push(
          '<li><span class="resume-skill-group-label">' +
          escapeHtml(group.label) + ':</span> ' +
          escapeHtml(cleaned.join(', ')) +
          '</li>'
        );
      }
    });

    if (!lines.length) return '';

    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Skills</h2>' +
      '<ul class="resume-skills-list">' + lines.join('') + '</ul>' +
      '</section>'
    );
  }

  function renderCertificationsSection(items) {
    var valid = (items || []).filter(function (item) {
      return String(item.name || '').trim() || String(item.issuer || '').trim();
    });
    if (!valid.length) return '';

    var entriesHtml = valid.map(function (item) {
      var name = String(item.name || '').trim();
      var issuer = String(item.issuer || '').trim();
      var date = String(item.date || '').trim();
      var credential = String(item.credential || '').trim();
      var linkObj = sanitizeUrl(credential);

      return (
        '<article class="resume-entry">' +
        '<div class="resume-entry-top">' +
        '<span class="resume-entry-primary">' + escapeHtml(name || issuer) + '</span>' +
        (date ? '<span class="resume-entry-meta">' + escapeHtml(date) + '</span>' : '') +
        '</div>' +
        ((name && issuer) || credential
          ? '<div class="resume-entry-sub">' +
            '<span>' + escapeHtml(name ? issuer : '') + '</span>' +
            (linkObj
              ? '<a class="resume-entry-link" href="' + escapeHtml(linkObj.href) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(linkObj.label) + '</a>'
              : (credential ? '<span class="resume-entry-meta">' + escapeHtml(credential) + '</span>' : '')) +
            '</div>'
          : '') +
        '</article>'
      );
    }).join('');

    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Certifications</h2>' +
      entriesHtml +
      '</section>'
    );
  }

  function renderAchievementsSection(items) {
    var valid = (items || []).filter(function (item) {
      return String(item.title || '').trim() || String(item.details || '').trim();
    });
    if (!valid.length) return '';

    var listHtml = valid.map(function (item) {
      var title = String(item.title || '').trim();
      var details = String(item.details || '').trim();
      var combined = title && details ? title + ' — ' + details : (title || details);
      return '<li>' + escapeHtml(combined) + '</li>';
    }).join('');

    return (
      '<section class="resume-section">' +
      '<h2 class="resume-section-heading">Achievements</h2>' +
      '<ul class="resume-bullets">' + listHtml + '</ul>' +
      '</section>'
    );
  }

  /**
   * Render full semantic resume HTML into #resume-preview from central state.
   * @param {object} state
   */
  function renderResume(state) {
    var previewEl = document.getElementById('resume-preview');
    if (!previewEl) return;

    var order = window.ResumeCraftTemplates.getSectionOrder(state.template);
    var sectionRenderers = {
      summary: function () { return renderSummarySection(state.personal.summary); },
      education: function () { return renderEducationSection(state.education); },
      experience: function () { return renderExperienceSection(state.experience); },
      projects: function () { return renderProjectsSection(state.projects); },
      skills: function () { return renderSkillsSection(state.skills); },
      certifications: function () { return renderCertificationsSection(state.certifications); },
      achievements: function () { return renderAchievementsSection(state.achievements); }
    };

    var headerHtml = renderHeader(state.personal);
    var bodyHtml = order.map(function (key) {
      return sectionRenderers[key] ? sectionRenderers[key]() : '';
    }).join('');

    if (!headerHtml && !bodyHtml) {
      previewEl.innerHTML =
        '<div class="text-center text-secondary py-5 my-5">' +
        '<p class="fw-semibold mb-1">Your resume preview is empty</p>' +
        '<p class="small mb-0">Start typing in the editor panels on the left or choose Load Sample Data from the Data menu.</p>' +
        '</div>';
      return;
    }

    previewEl.innerHTML = headerHtml + bodyHtml;
  }

  /**
   * Scale A4 preview to fit the available pane width and detect 1-page overflow.
   */
  function updateScaleAndOverflow() {
    var previewPane = document.getElementById('builder-preview-pane');
    var wrapper = document.getElementById('a4-scale-wrapper');
    var resumeEl = document.getElementById('resume-preview');
    var zoomLabel = document.getElementById('preview-zoom-label');
    var overflowAlert = document.getElementById('overflow-warning');
    var fitBadge = document.getElementById('page-fit-badge');

    if (!previewPane || !wrapper || !resumeEl) return;

    var paneStyle = window.getComputedStyle(previewPane);
    var horizontalPad = parseFloat(paneStyle.paddingLeft || '0') + parseFloat(paneStyle.paddingRight || '0');
    var availableWidth = previewPane.clientWidth - horizontalPad;
    var a4WidthPx = resumeEl.offsetWidth;

    if (availableWidth > 0 && a4WidthPx > 0) {
      var scale = Math.min(1, availableWidth / a4WidthPx);
      resumeEl.style.transform = scale < 0.999 ? 'scale(' + scale.toFixed(4) + ')' : 'none';
      wrapper.style.height = Math.ceil(resumeEl.scrollHeight * scale + 16) + 'px';
      if (zoomLabel) {
        zoomLabel.textContent = 'Scale: ' + Math.round(scale * 100) + '%';
      }
    }

    // 1 A4 page height at exact 210:297 ratio
    if (a4WidthPx > 0) {
      var a4HeightPx = a4WidthPx * (297 / 210);
      var isOverflowing = resumeEl.scrollHeight > a4HeightPx + 3;

      resumeEl.classList.toggle('is-overflowing', isOverflowing);

      if (overflowAlert) {
        overflowAlert.classList.toggle('d-none', !isOverflowing);
        overflowAlert.classList.toggle('d-flex', isOverflowing);
      }

      if (fitBadge) {
        if (isOverflowing) {
          fitBadge.className = 'badge text-bg-warning bg-opacity-25 text-dark border border-warning';
          fitBadge.textContent = 'Exceeds 1 page';
        } else {
          fitBadge.className = 'badge text-bg-success bg-opacity-10 text-success border border-success border-opacity-25';
          fitBadge.textContent = 'Fits on 1 page';
        }
      }
    }
  }

  /**
   * Evaluate resume completeness and ATS best practices (5 checks, 20 pts each).
   * @param {object} state
   * @returns {{ score: number, checks: Array<{ passed: boolean, label: string, detail: string }> }}
   */
  function evaluateAts(state) {
    var p = state.personal || {};
    var email = String(p.email || '').trim();
    var phone = String(p.phone || '').trim();
    var summary = String(p.summary || '').trim();

    var hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    var phoneDigits = phone.replace(/\D/g, '');
    var hasPhone = phoneDigits.length >= 7;
    var summaryValid = summary.length > 0 && summary.length <= 600;

    // Collect all experience & project bullets
    var allBullets = [];
    (state.experience || []).forEach(function (exp) {
      allBullets = allBullets.concat(parseBullets(exp.bullets));
    });
    (state.projects || []).forEach(function (proj) {
      allBullets = allBullets.concat(parseBullets(proj.bullets));
    });

    var verbMatched = 0;
    allBullets.forEach(function (line) {
      var firstWord = line.split(/\s+/)[0].replace(/[^a-zA-Z]/g, '').toLowerCase();
      if (ACTION_VERB_SET.has(firstWord)) {
        verbMatched += 1;
      }
    });

    var bulletsPass = allBullets.length > 0 && verbMatched / allBullets.length >= 0.7;

    // Check for empty / blank entries in repeatable lists and overall section coverage
    var hasBlankEntry = false;
    (state.education || []).forEach(function (e) {
      if (!String(e.institution || '').trim() && !String(e.degree || '').trim() && !String(e.field || '').trim()) {
        hasBlankEntry = true;
      }
    });
    (state.experience || []).forEach(function (e) {
      if (!String(e.company || '').trim() && !String(e.role || '').trim() && !parseBullets(e.bullets).length) {
        hasBlankEntry = true;
      }
    });
    (state.projects || []).forEach(function (e) {
      if (!String(e.name || '').trim() && !String(e.techStack || '').trim() && !parseBullets(e.bullets).length) {
        hasBlankEntry = true;
      }
    });
    (state.certifications || []).forEach(function (e) {
      if (!String(e.name || '').trim() && !String(e.issuer || '').trim()) {
        hasBlankEntry = true;
      }
    });
    (state.achievements || []).forEach(function (e) {
      if (!String(e.title || '').trim() && !String(e.details || '').trim()) {
        hasBlankEntry = true;
      }
    });

    var skillCount = ['Languages', 'Frameworks', 'Tools', 'Other'].reduce(function (acc, grp) {
      return acc + ((state.skills && state.skills[grp]) ? state.skills[grp].length : 0);
    }, 0);

    var populatedCoreSections = [
      (state.education || []).length > 0,
      (state.experience || []).length > 0 || (state.projects || []).length > 0,
      skillCount > 0
    ].filter(Boolean).length;

    var noEmptySectionsPass = !hasBlankEntry && populatedCoreSections >= 2;

    var checks = [
      {
        passed: hasEmail,
        label: 'Valid email address included',
        detail: hasEmail ? 'Found' : 'Add email'
      },
      {
        passed: hasPhone,
        label: 'Phone number included',
        detail: hasPhone ? 'Found' : 'Add phone'
      },
      {
        passed: summaryValid,
        label: 'Summary present & under 600 chars',
        detail: summary.length === 0 ? 'Missing' : summary.length + '/600'
      },
      {
        passed: bulletsPass,
        label: 'Bullets start with action verbs',
        detail: allBullets.length ? verbMatched + '/' + allBullets.length + ' bullets' : 'Add bullets'
      },
      {
        passed: noEmptySectionsPass,
        label: 'No blank entries; core sections filled',
        detail: hasBlankEntry ? 'Blank entry' : (populatedCoreSections >= 2 ? 'Clean' : 'Add sections')
      }
    ];

    var score = checks.reduce(function (sum, item) {
      return sum + (item.passed ? 20 : 0);
    }, 0);

    return { score: score, checks: checks };
  }

  /**
   * Render ATS readiness score bar and checklist UI.
   * @param {object} state
   */
  function renderAtsTips(state) {
    var result = evaluateAts(state);
    var scoreVal = document.getElementById('ats-score-value');
    var scoreBar = document.getElementById('ats-score-bar');
    var scoreProgress = document.getElementById('ats-score-progress');
    var checklistEl = document.getElementById('ats-checklist');

    if (scoreVal) {
      scoreVal.textContent = result.score + ' / 100';
      scoreVal.className = 'badge ' + (result.score >= 80 ? 'text-bg-success' : (result.score >= 60 ? 'text-bg-primary' : 'text-bg-warning text-dark'));
    }

    if (scoreBar) {
      scoreBar.style.width = result.score + '%';
      scoreBar.className = 'progress-bar ' + (result.score >= 80 ? 'bg-success' : (result.score >= 60 ? 'bg-primary' : 'bg-warning'));
    }

    if (scoreProgress) {
      scoreProgress.setAttribute('aria-valuenow', String(result.score));
    }

    if (checklistEl) {
      checklistEl.innerHTML = result.checks.map(function (c) {
        var icon = c.passed
          ? '<i class="bi bi-check-circle-fill text-success me-2" aria-hidden="true"></i>'
          : '<i class="bi bi-circle text-secondary me-2" aria-hidden="true"></i>';
        return (
          '<li class="ats-check-item d-flex justify-content-between align-items-center">' +
          '<span class="' + (c.passed ? 'text-dark' : 'text-secondary') + '">' + icon + escapeHtml(c.label) + '</span>' +
          '<span class="small text-secondary ms-2">' + escapeHtml(c.detail) + '</span>' +
          '</li>'
        );
      }).join('');
    }
  }

  window.ResumeCraftPreview = {
    escapeHtml: escapeHtml,
    sanitizeUrl: sanitizeUrl,
    parseBullets: parseBullets,
    renderResume: renderResume,
    updateScaleAndOverflow: updateScaleAndOverflow,
    renderAtsTips: renderAtsTips
  };
})(window);
