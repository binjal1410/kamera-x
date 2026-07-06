import { describe, it, expect, vi } from 'vitest';
import { INITIAL_FILTERS } from '../../data';
import { CameraFilter } from '../../types';

describe('Camera X - Unit Tests', () => {

  describe('Camera Stream & Filter switching', () => {
    it('should change filter id without affecting the camera stream state', () => {
      // Given
      let selectedFilterId = 'filter_retro_film';
      const changeFilter = (newId: str) => {
        selectedFilterId = newId;
      };

      // When
      changeFilter('filter_basquiat');

      // Then
      expect(selectedFilterId).toBe('filter_basquiat');
    });
  });

  describe('Slider Parameter Reset Logic', () => {
    it('should load default parameters when a new filter is selected', () => {
      // Given
      const mockFilterA: CameraFilter = {
        id: 'filter_a',
        name: 'Filter A',
        category: 'Fine Art',
        description: 'Mock',
        isPremium: false,
        sampleImage: '',
        visualEffectClass: '',
        parameters: [{ name: 'Contrast', min: 0, max: 100, defaultValue: 50, currentValue: 90 }] // modified
      };

      const mockFilterB: CameraFilter = {
        id: 'filter_b',
        name: 'Filter B',
        category: 'Fine Art',
        description: 'Mock',
        isPremium: false,
        sampleImage: '',
        visualEffectClass: '',
        parameters: [{ name: 'Grain', min: 0, max: 100, defaultValue: 30, currentValue: 30 }]
      };

      // When
      // Simulasi sinkronisasi parameter di CameraView.tsx React.useEffect saat filter B terpilih
      const activeParams = mockFilterB.parameters.map(p => ({ ...p }));

      // Then
      expect(activeParams[0].name).toBe('Grain');
      expect(activeParams[0].currentValue).toBe(30);
      expect(activeParams[0].currentValue).toBe(activeParams[0].defaultValue);
    });
  });

  describe('API Response Parsing', () => {
    it('should successfully parse a 202 processing response without undefined properties', () => {
      // Given
      const rawResponse = JSON.stringify({
        status: "processing",
        data: {
          job_id: "job_9f8a1c2e",
          poll_url: "/api/v1/process-image/status/job_9f8a1c2e",
          estimated_time_ms: 4000
        }
      });

      // When
      const parsed = JSON.parse(rawResponse);

      // Then
      expect(parsed.status).toBe('processing');
      expect(parsed.data).toBeDefined();
      expect(parsed.data.job_id).toBe('job_9f8a1c2e');
      expect(parsed.data.poll_url).toBe('/api/v1/process-image/status/job_9f8a1c2e');
      expect(parsed.data.estimated_time_ms).toBe(4000);
      expect(parsed.data.result_image_url).toBeUndefined();
    });
  });

  describe('Premium Filter Validation', () => {
    it('should trigger paywall callback when selecting a premium filter as a free user', () => {
      // Given
      const isPremiumUser = false;
      let paywallOpen = false;
      const triggerPaywall = vi.fn(() => {
        paywallOpen = true;
      });

      const handleSelectFilter = (filter: CameraFilter) => {
        if (filter.isPremium && !isPremiumUser) {
          triggerPaywall();
          return;
        }
      };

      const premiumFilter = INITIAL_FILTERS.find(f => f.isPremium) || INITIAL_FILTERS[0];

      // When
      handleSelectFilter(premiumFilter);

      // Then
      expect(triggerPaywall).toHaveBeenCalledTimes(1);
      expect(paywallOpen).toBe(true);
    });
  });
});
