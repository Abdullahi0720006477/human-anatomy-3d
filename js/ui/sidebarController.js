/**
 * Sidebar Controller
 * Manages anatomical system layer toggles, opacity sliders, exploded view slider,
 * quick visibility presets, and live organ search directory.
 */
(function (global) {
  'use strict';

  class SidebarController {
    constructor(sceneManager, callbacks = {}) {
      this.sceneManager = sceneManager;
      this.callbacks = callbacks;

      this.systemListEl = document.getElementById('system-list');
      this.searchInputEl = document.getElementById('organ-search');
      this.searchResultsEl = document.getElementById('search-results');
      this.explodeSliderEl = document.getElementById('explode-slider');
      this.explodeValueEl = document.getElementById('explode-value');

      this._renderSystemCards();
      this._bindSearch();
      this._bindExplodeSlider();
      this._bindQuickPresets();
    }

    _renderSystemCards() {
      this.systemListEl.innerHTML = '';

      global.AnatomyData.SYSTEMS.forEach((sys) => {
        const organCount = global.AnatomyData.getOrgansBySystem(sys.id).length;
        const card = document.createElement('div');
        card.className = `system-card${sys.defaultVisible ? '' : ' inactive'}`;
        card.dataset.systemId = sys.id;

        card.innerHTML = `
          <div class="system-card-top">
            <label class="system-label" for="toggle-${sys.id}">
              <span class="system-dot" style="background:${sys.color}"></span>
              <span class="system-name">${sys.name}</span>
              ${organCount > 0 ? `<span class="system-count">(${organCount})</span>` : ''}
            </label>
            <label class="switch" title="Toggle ${sys.name}">
              <input type="checkbox" id="toggle-${sys.id}" ${sys.defaultVisible ? 'checked' : ''} />
              <span class="slider-toggle"></span>
            </label>
          </div>
          <div class="range-row">
            <span>Opacity</span>
            <input
              type="range"
              class="range-input"
              id="opacity-${sys.id}"
              min="0.08"
              max="1"
              step="0.02"
              value="${sys.defaultOpacity}"
              aria-label="${sys.name} opacity"
            />
            <span id="opacity-val-${sys.id}">${Math.round(sys.defaultOpacity * 100)}%</span>
          </div>
        `;

        const checkbox = card.querySelector(`#toggle-${sys.id}`);
        const opacityInput = card.querySelector(`#opacity-${sys.id}`);
        const opacityVal = card.querySelector(`#opacity-val-${sys.id}`);

        checkbox.addEventListener('change', () => {
          this.sceneManager.setSystemVisibility(sys.id, checkbox.checked);
          card.classList.toggle('inactive', !checkbox.checked);
        });

        opacityInput.addEventListener('input', () => {
          const val = parseFloat(opacityInput.value);
          opacityVal.textContent = `${Math.round(val * 100)}%`;
          this.sceneManager.setSystemOpacity(sys.id, val);
          if (!checkbox.checked) {
            checkbox.checked = true;
            this.sceneManager.setSystemVisibility(sys.id, true);
            card.classList.remove('inactive');
          }
        });

        this.systemListEl.appendChild(card);
      });
    }

    syncSystemState(systemId, visible, opacity) {
      const card = this.systemListEl.querySelector(`[data-system-id="${systemId}"]`);
      if (!card) return;
      const checkbox = card.querySelector(`#toggle-${systemId}`);
      const opacityInput = card.querySelector(`#opacity-${systemId}`);
      const opacityVal = card.querySelector(`#opacity-val-${systemId}`);

      if (visible !== undefined) {
        checkbox.checked = visible;
        card.classList.toggle('inactive', !visible);
        this.sceneManager.setSystemVisibility(systemId, visible);
      }
      if (opacity !== undefined) {
        opacityInput.value = opacity;
        opacityVal.textContent = `${Math.round(opacity * 100)}%`;
        this.sceneManager.setSystemOpacity(systemId, opacity);
      }
    }

    _bindSearch() {
      const allOrgans = Object.values(global.AnatomyData.ORGANS);

      const renderResults = (query) => {
        const q = query.trim().toLowerCase();
        this.searchResultsEl.innerHTML = '';
        if (!q) {
          this.searchResultsEl.classList.add('hidden');
          return;
        }

        const matches = allOrgans.filter((o) => {
          const sys = global.AnatomyData.getSystemById(o.system);
          return (
            o.name.toLowerCase().includes(q) ||
            o.latin.toLowerCase().includes(q) ||
            o.region.toLowerCase().includes(q) ||
            (sys && sys.name.toLowerCase().includes(q))
          );
        });

        this.searchResultsEl.classList.remove('hidden');

        if (matches.length === 0) {
          this.searchResultsEl.innerHTML = `<div class="quiz-subtext" style="padding:6px;">No anatomical structures found.</div>`;
          return;
        }

        matches.forEach((organ) => {
          const sys = global.AnatomyData.getSystemById(organ.system);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'search-result-item';
          btn.innerHTML = `
            <span>${organ.name}</span>
            <span class="badge-sys">${sys ? sys.name.replace(' System', '') : ''}</span>
          `;
          btn.addEventListener('click', () => {
            this.syncSystemState(organ.system, true);
            if (this.callbacks.onSelectOrgan) {
              this.callbacks.onSelectOrgan(organ.id);
            }
            this.searchInputEl.value = '';
            this.searchResultsEl.classList.add('hidden');
          });
          this.searchResultsEl.appendChild(btn);
        });
      };

      this.searchInputEl.addEventListener('input', (e) => renderResults(e.target.value));
    }

    _bindExplodeSlider() {
      this.explodeSliderEl.addEventListener('input', () => {
        const v = parseFloat(this.explodeSliderEl.value);
        this.explodeValueEl.textContent = `${Math.round(v * 100)}%`;
        this.sceneManager.setExplodeAmount(v);
      });
    }

    _bindQuickPresets() {
      document.getElementById('preset-organs').addEventListener('click', () => {
        this.syncSystemState('shell', true, 0.16);
        this.syncSystemState('skeletal', true, 0.25);
        this.syncSystemState('muscular', false, 0.72);
        this.syncSystemState('nervous', true, 1.0);
        this.syncSystemState('circulatory', true, 1.0);
        this.syncSystemState('respiratory', true, 0.75);
        this.syncSystemState('digestive', true, 1.0);
        this.syncSystemState('urinary', true, 1.0);
        this.sceneManager.setCameraPreset('torso');
      });

      document.getElementById('preset-skeleton').addEventListener('click', () => {
        global.AnatomyData.SYSTEMS.forEach((s) => {
          this.syncSystemState(s.id, s.id === 'skeletal' || s.id === 'shell', s.id === 'shell' ? 0.14 : 1.0);
        });
        this.sceneManager.setCameraPreset('front');
      });

      document.getElementById('preset-muscles').addEventListener('click', () => {
        global.AnatomyData.SYSTEMS.forEach((s) => {
          const show = s.id === 'muscular' || s.id === 'skeletal' || s.id === 'shell';
          this.syncSystemState(s.id, show, s.id === 'shell' ? 0.14 : 0.92);
        });
        this.sceneManager.setCameraPreset('front');
      });

      document.getElementById('preset-reset').addEventListener('click', () => {
        global.AnatomyData.SYSTEMS.forEach((s) => {
          this.syncSystemState(s.id, s.defaultVisible, s.defaultOpacity);
        });
        this.explodeSliderEl.value = '0';
        this.explodeValueEl.textContent = '0%';
        this.sceneManager.setExplodeAmount(0);
        this.sceneManager.setCameraPreset('front');
      });
    }
  }

  global.SidebarController = SidebarController;
})(window);
