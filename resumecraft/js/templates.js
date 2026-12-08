/**
 * ResumeCraft — Template Switcher & Layout Configuration
 * Manages template selection, accent color presets, and ATS section ordering.
 */
(function (window) {
  'use strict';

  var VALID_TEMPLATES = ['minimalist', 'modern', 'academic'];
  var ACCENT_PRESETS = ['#1e40af', '#0f766e', '#334155', '#881337', '#14532d'];

  var SECTION_ORDERS = {
    minimalist: ['summary', 'experience', 'education', 'projects', 'skills', 'certifications', 'achievements'],
    modern: ['summary', 'experience', 'education', 'projects', 'skills', 'certifications', 'achievements'],
    academic: ['education', 'projects', 'summary', 'experience', 'skills', 'certifications', 'achievements']
  };

  /**
   * Normalize template name to a supported key.
   * @param {string} name
   * @returns {string}
   */
  function normalizeTemplate(name) {
    var lower = String(name || '').toLowerCase().trim();
    return VALID_TEMPLATES.indexOf(lower) !== -1 ? lower : 'minimalist';
  }

  /**
   * Normalize accent hex color to one of the supported presets.
   * @param {string} color
   * @returns {string}
   */
  function normalizeAccent(color) {
    var lower = String(color || '').toLowerCase().trim();
    return ACCENT_PRESETS.indexOf(lower) !== -1 ? lower : ACCENT_PRESETS[0];
  }

  /**
   * Return the ordered section keys for a given template.
   * @param {string} templateName
   * @returns {string[]}
   */
  function getSectionOrder(templateName) {
    var key = normalizeTemplate(templateName);
    return SECTION_ORDERS[key].slice();
  }

  /**
   * Apply template class, accent variable, and toolbar UI states.
   * @param {string} templateName
   * @param {string} accentColor
   */
  function applyTemplate(templateName, accentColor) {
    var activeTemplate = normalizeTemplate(templateName);
    var activeAccent = normalizeAccent(accentColor);
    var previewEl = document.getElementById('resume-preview');

    if (previewEl) {
      VALID_TEMPLATES.forEach(function (tpl) {
        previewEl.classList.remove('template-' + tpl);
      });
      previewEl.classList.add('template-' + activeTemplate);
      previewEl.style.setProperty('--rc-accent', activeAccent);
    }

    var switcher = document.getElementById('template-switcher');
    if (switcher) {
      var buttons = switcher.querySelectorAll('[data-template]');
      buttons.forEach(function (btn) {
        var isMatch = btn.getAttribute('data-template') === activeTemplate;
        btn.classList.toggle('active', isMatch);
        btn.classList.toggle('btn-secondary', isMatch);
        btn.classList.toggle('btn-outline-secondary', !isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
    }

    var accentWrap = document.getElementById('accent-picker-wrap');
    if (accentWrap) {
      if (activeTemplate === 'modern') {
        accentWrap.classList.remove('d-none');
        accentWrap.classList.add('d-flex');
      } else {
        accentWrap.classList.add('d-none');
        accentWrap.classList.remove('d-flex');
      }

      var swatches = accentWrap.querySelectorAll('[data-color]');
      swatches.forEach(function (swatch) {
        var isMatch = swatch.getAttribute('data-color').toLowerCase() === activeAccent;
        swatch.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });
    }
  }

  /**
   * Bind click listeners to template switcher and accent swatches.
   * @param {function(string): void} onTemplateChange
   * @param {function(string): void} onAccentChange
   */
  function init(onTemplateChange, onAccentChange) {
    var switcher = document.getElementById('template-switcher');
    if (switcher) {
      switcher.addEventListener('click', function (event) {
        var btn = event.target.closest('[data-template]');
        if (!btn) return;
        var nextTemplate = normalizeTemplate(btn.getAttribute('data-template'));
        onTemplateChange(nextTemplate);
      });
    }

    var accentWrap = document.getElementById('accent-picker-wrap');
    if (accentWrap) {
      accentWrap.addEventListener('click', function (event) {
        var swatch = event.target.closest('[data-color]');
        if (!swatch) return;
        var nextColor = normalizeAccent(swatch.getAttribute('data-color'));
        onAccentChange(nextColor);
      });
    }
  }

  window.ResumeCraftTemplates = {
    VALID_TEMPLATES: VALID_TEMPLATES,
    ACCENT_PRESETS: ACCENT_PRESETS,
    normalizeTemplate: normalizeTemplate,
    normalizeAccent: normalizeAccent,
    getSectionOrder: getSectionOrder,
    applyTemplate: applyTemplate,
    init: init
  };
})(window);
