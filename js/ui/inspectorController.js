/**
 * Inspector Controller
 * Displays structured educational details for the currently selected organ or bone.
 */
(function (global) {
  'use strict';

  class InspectorController {
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.containerEl = document.getElementById('study-panel');
      this.renderEmpty();
    }

    renderEmpty() {
      const totalOrgans = Object.keys(global.AnatomyData.ORGANS).length;
      this.containerEl.innerHTML = `
        <div class="inspector-empty">
          <h3>Select Any 3D Structure</h3>
          <p>
            Click any organ, bone, or muscle on the 3D human model to inspect its
            medical name, primary function, key student facts, and related structures.
          </p>
        </div>
        <div class="info-card">
          <h4>Study Guide Overview</h4>
          <p>
            This interactive atlas includes <strong>${totalOrgans} clickable anatomical structures</strong>
            across <strong>7 physiological systems</strong>.
          </p>
          <ul class="facts-list">
            <li>Use <strong>Layer Opacity</strong> to create an X-Ray view of deep internal organs.</li>
            <li>Drag the <strong>Exploded View</strong> slider to separate overlapping systems.</li>
            <li>Switch to <strong>Student Quiz</strong> in the top bar to test your knowledge!</li>
          </ul>
        </div>
      `;
    }

    renderOrgan(organId) {
      const organ = global.AnatomyData.getOrganById(organId);
      if (!organ) {
        this.renderEmpty();
        return;
      }

      const sys = global.AnatomyData.getSystemById(organ.system);
      const sysColor = sys ? sys.color : '#38bdf8';

      const factsHtml = organ.facts.map((f) => `<li>${f}</li>`).join('');
      const relatedHtml = (organ.related || [])
        .map((rid) => {
          const rel = global.AnatomyData.getOrganById(rid);
          if (!rel) return '';
          return `<button type="button" class="chip" data-related-id="${rel.id}">${rel.name}</button>`;
        })
        .join('');

      this.containerEl.innerHTML = `
        <div class="organ-header-card">
          <span class="organ-system-pill">
            <span class="system-dot" style="background:${sysColor}; width:8px; height:8px;"></span>
            ${sys ? sys.name : organ.system}
          </span>
          <h2 class="organ-title">${organ.name}</h2>
          <div class="organ-latin">${organ.latin}</div>
          <div class="organ-region">Region: ${organ.region}</div>
        </div>

        <div class="info-card">
          <h4>Overview</h4>
          <p>${organ.summary}</p>
        </div>

        <div class="info-card">
          <h4>Primary Function</h4>
          <p>${organ.functionText}</p>
        </div>

        <div class="info-card">
          <h4>Key Facts for Students</h4>
          <ul class="facts-list">${factsHtml}</ul>
        </div>

        ${
          relatedHtml
            ? `<div class="info-card">
                 <h4>Related Structures</h4>
                 <div class="related-chips">${relatedHtml}</div>
               </div>`
            : ''
        }
      `;

      // Wire clickable related structure chips
      this.containerEl.querySelectorAll('[data-related-id]').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (this.callbacks.onSelectOrgan) {
            this.callbacks.onSelectOrgan(chip.dataset.relatedId);
          }
        });
      });
    }
  }

  global.InspectorController = InspectorController;
})(window);
