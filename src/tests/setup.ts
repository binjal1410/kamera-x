import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock canvas API if needed by components
HTMLCanvasElement.prototype.getContext = vi.fn().mockImplementation(() => {
  return {
    fillRect: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    getImageData: vi.fn().mockReturnValue({
      data: new Uint8ClampedArray(4),
      width: 1,
      height: 1
    }),
    putImageData: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    fillText: vi.fn(),
    createRadialGradient: vi.fn().mockReturnValue({
      addColorStop: vi.fn()
    }),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    closePath: vi.fn(),
  };
});

// Mock MediaDevices and getUserMedia for jsdom
Object.defineProperty(navigator, 'mediaDevices', {
  writable: True,
  value: {
    getUserMedia: vi.fn().mockResolvedValue(new MediaStream()),
  },
});
