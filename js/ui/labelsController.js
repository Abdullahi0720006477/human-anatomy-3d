/**
 * 3D-to-2D Projected Callout Labels Controller
 * Renders clickable anatomical callout pins anchored to 3D organ coordinates.
 */
(function (global) {
  'use strict';

  class LabelsController {
    constructor(sceneManager, callbacks = {}) {
      this.sceneManager = sceneManager;
      this.callbacks = callbacks;
      this.layerEl = document.getElementById('labels-layer');
      this.enabled = false;
      this.pinElements = {};
    }

    setEnabled(enabled) {
      this.enabled = enabled;
      this.layerEl.classList.toggle('hidden', !enabled);
      if (enabled) this.update();
    }

    update() {
      if (!this.enabled) return;

      const projected = this.sceneManager.getProjectedLabels();
      const activeIds = new Set();

      projected.forEach((item) => {
        activeIds.add(item.organId);
        let pin = this.pinElements[item.organId];
        if (!pin) {
          pin = document.createElement('button');
          pin.type = 'button';
          pin.className = 'callout-pin';
          pin.textContent = item.name;
          pin.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.callbacks.onSelectOrgan) {
              this.callbacks.onSelectOrgan(item.organId);
            }
          });
          this.layerEl.appendChild(pin);
          this.pinElements[item.organId] = pin;
        }

        pin.style.display = 'block';
        pin.style.left = `${item.x.toFixed(1)}px`;
        pin.style.top = `${item.y.toFixed(1)}px`;
        pin.classList.toggle('selected', item.selected);
      });

      // Hide pins for invisible systems or behind-camera organs
      Object.keys(this.pinElements).forEach((id) => {
        if (!activeIds.has(id)) {
          this.pinElements[id].style.display = 'none';
        }
      });
    }
  }

  global.LabelsController = LabelsController;
})(window);
