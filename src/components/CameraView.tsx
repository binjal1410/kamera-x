import React from 'react';
import {
  Camera,
  Grid3X3,
  Sparkles,
  Sliders,
  Image as ImageIcon,
  Zap,
  ZapOff,
  RotateCw,
  SlidersHorizontal,
  FolderOpen,
  X,
  Check,
  AlertCircle,
  HelpCircle,
  Clock,
  Smartphone,
  ShieldAlert,
  Loader2,
  Trash2,
  ArrowRight
} from 'lucide-react';
import { CameraFilter, CapturedWork, FilterParameter } from '../types';
import { MOCK_SCENES, MockScene } from '../data';

// Capacitor Native Plugins
import { Camera as CapCamera } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Media } from '@capacitor-community/media';

interface CameraViewProps {
  filter: CameraFilter;
  hasPermission: boolean;
  onRequestPermission: () => void;
  isPremiumUser: boolean;
  onPremiumTrigger: () => void;
  isOnline: boolean;
  onPhotoCaptured: (work: CapturedWork) => void;
  // State from parent
  aspectRatio: '1:1' | '4:3' | '16:9';
  setAspectRatio: (v: '1:1' | '4:3' | '16:9') => void;
  showGrid: boolean;
  setShowGrid: (v: boolean) => void;
  flashOn: boolean;
  setFlashOn: (v: boolean) => void;
}

export default function CameraView({
  filter,
  hasPermission,
  onRequestPermission,
  isPremiumUser,
  onPremiumTrigger,
  isOnline,
  onPhotoCaptured,
  aspectRatio,
  setAspectRatio,
  showGrid,
  setShowGrid,
  flashOn,
  setFlashOn,
}: CameraViewProps) {
  // Local active parameters
  const [params, setParams] = React.useState<FilterParameter[]>(filter.parameters);
  const [selectedScene, setSelectedScene] = React.useState<MockScene>(MOCK_SCENES[0]);
  const [isWebcamActive, setIsWebcamActive] = React.useState(false);
  const [isSlidersPanelOpen, setIsSlidersPanelOpen] = React.useState(true);
  
  // Camera Permission State linked to Capacitor Camera status
  const [cameraPermission, setCameraPermission] = React.useState<'granted' | 'denied' | 'prompt' | 'prompt-with-rationale'>('prompt');

  // Capturing lifecycle states
  const [isShutterFlashing, setIsShutterFlashing] = React.useState(false);
  const [isProcessingAI, setIsProcessingAI] = React.useState(false);
  const [aiProgress, setAiProgress] = React.useState(0);
  const [capturedPreview, setCapturedPreview] = React.useState<string | null>(null);

  // Webcam video ref
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const imageRef = React.useRef<HTMLImageElement>(null);

  // Check camera permissions on mount and when hasPermission changes
  React.useEffect(() => {
    const checkPermission = async () => {
      try {
        const status = await CapCamera.checkPermissions();
        setCameraPermission(status.camera);
      } catch (e) {
        console.warn("Failed to check native camera permissions, using prop fallback:", e);
        setCameraPermission(hasPermission ? 'granted' : 'denied');
      }
    };
    checkPermission();
  }, [hasPermission]);

  // Request native permission helper
  const requestPermission = async () => {
    try {
      const status = await CapCamera.requestPermissions({ permissions: ['camera'] });
      setCameraPermission(status.camera);
      if (status.camera === 'granted') {
        onRequestPermission(); // sync parent state
      }
    } catch (e) {
      console.warn("Failed to request native camera permissions, using prop fallback:", e);
      onRequestPermission();
      setCameraPermission('granted');
    }
  };

  // Sync webcam toggle with permission check
  React.useEffect(() => {
    if (isWebcamActive && cameraPermission !== 'granted') {
      requestPermission();
    }
  }, [isWebcamActive, cameraPermission]);

  // Sync parameter defaults when filter changes
  React.useEffect(() => {
    setParams(filter.parameters.map(p => ({ ...p })));
  }, [filter]);

  // Webcam activation logic
  React.useEffect(() => {
    if (isWebcamActive && cameraPermission === 'granted') {
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          streamRef.current = stream;
        })
        .catch((err) => {
          console.error("Gagal mengakses webcam:", err);
          setIsWebcamActive(false);
        });
    } else {
      stopWebcam();
    }

    return () => stopWebcam();
  }, [isWebcamActive, cameraPermission]);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const applyGenerativeFilter = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const intensity = (params[0]?.currentValue ?? 50) / 100;
    const secondParam = (params[1]?.currentValue ?? 50) / 100;
    const thirdParam = (params[2]?.currentValue ?? 50) / 100;

    switch (filter.id) {
      case 'filter_retro_film': {
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        const sepiaFactor = 0.3 + thirdParam * 0.4;
        const contrastFactor = 1 + intensity * 0.4;
        const saturateFactor = 1 + secondParam * 0.5;

        for (let i = 0; i < data.length; i += 4) {
          let r = data[i];
          let g = data[i+1];
          let b = data[i+2];

          r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255;
          g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255;
          b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255;

          const tr = 0.393 * r + 0.769 * g + 0.189 * b;
          const tg = 0.349 * r + 0.686 * g + 0.168 * b;
          const tb = 0.272 * r + 0.534 * g + 0.131 * b;

          r = r * (1 - sepiaFactor) + tr * sepiaFactor;
          g = g * (1 - sepiaFactor) + tg * sepiaFactor;
          b = b * (1 - sepiaFactor) + tb * sepiaFactor;

          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          r = gray + (r - gray) * saturateFactor;
          g = gray + (g - gray) * saturateFactor;
          b = gray + (b - gray) * saturateFactor;

          data[i] = Math.min(255, Math.max(0, r));
          data[i+1] = Math.min(255, Math.max(0, g));
          data[i+2] = Math.min(255, Math.max(0, b));
        }
        ctx.putImageData(imgData, 0, 0);

        const grainIntensity = intensity * 25;
        const noiseData = ctx.getImageData(0, 0, width, height);
        const nd = noiseData.data;
        for (let i = 0; i < nd.length; i += 4) {
          const noise = (Math.random() - 0.5) * grainIntensity;
          nd[i] = Math.min(255, Math.max(0, nd[i] + noise));
          nd[i+1] = Math.min(255, Math.max(0, nd[i+1] + noise));
          nd[i+2] = Math.min(255, Math.max(0, nd[i+2] + noise));
        }
        ctx.putImageData(noiseData, 0, 0);

        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const grad = ctx.createRadialGradient(0, height / 2, 0, 0, height / 2, width * 0.8);
        grad.addColorStop(0, `rgba(245, 115, 60, ${0.15 + secondParam * 0.25})`);
        grad.addColorStop(0.5, `rgba(245, 169, 71, ${0.05 + secondParam * 0.1})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        const vigGrad = ctx.createRadialGradient(
          width / 2, height / 2, Math.min(width, height) * 0.4,
          width / 2, height / 2, Math.max(width, height) * 0.7
        );
        vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
        vigGrad.addColorStop(1, 'rgba(0,0,0,0.65)');
        ctx.fillStyle = vigGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();

        ctx.save();
        ctx.font = 'bold 9px Courier New, monospace';
        ctx.fillStyle = '#f5a947';
        ctx.fillText(`KAX_FILM 05 JUL 2026`, width - 130, height - 12);
        ctx.restore();
        break;
      }

      case 'filter_basquiat': {
        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        const contrastFactor = 1.3 + intensity * 0.8;
        const posterizeVal = Math.max(3, Math.round(8 - secondParam * 5));

        const temp = new Uint8ClampedArray(data.length);
        for (let i = 0; i < data.length; i += 4) {
          let r = data[i];
          let g = data[i+1];
          let b = data[i+2];

          r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255;
          g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255;
          b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255;

          r = Math.round(r / 255 * posterizeVal) / posterizeVal * 255;
          g = Math.round(g / 255 * posterizeVal) / posterizeVal * 255;
          b = Math.round(b / 255 * posterizeVal) / posterizeVal * 255;

          const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          if (luminance < 0.22) {
            r = 27; g = 27; b = 36;
          } else if (luminance < 0.48) {
            if (i % 8 < 4) {
              r = 210; g = 60; b = 50;
            } else {
              r = 50; g = 90; b = 180;
            }
          } else if (luminance < 0.75) {
            r = 230; g = 180; b = 60;
          } else {
            r = 235; g = 230; b = 215;
          }

          temp[i] = Math.min(255, Math.max(0, r));
          temp[i+1] = Math.min(255, Math.max(0, g));
          temp[i+2] = Math.min(255, Math.max(0, b));
          temp[i+3] = data[i+3];
        }

        for (let i = 0; i < data.length; i++) {
          data[i] = temp[i];
        }
        ctx.putImageData(imgData, 0, 0);

        ctx.save();
        ctx.strokeStyle = `rgba(229, 72, 77, ${0.4 + intensity * 0.4})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const x = 20 + Math.random() * (width - 40);
          const y = 20 + Math.random() * (height - 40);
          ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.strokeStyle = '#f5a947';
        ctx.lineWidth = 2.5;
        ctx.fillStyle = '#f5a947';
        const crownX = width * 0.15;
        const crownY = height * 0.18;
        ctx.beginPath();
        ctx.moveTo(crownX, crownY);
        ctx.lineTo(crownX - 12, crownY + 20);
        ctx.lineTo(crownX + 28, crownY + 20);
        ctx.lineTo(crownX + 16, crownY);
        ctx.lineTo(crownX + 8, crownY + 10);
        ctx.lineTo(crownX, crownY);
        ctx.closePath();
        ctx.stroke();
        if (Math.random() > 0.4) ctx.fill();

        ctx.fillStyle = '#e5484d';
        ctx.font = '900 12px "Courier New", monospace';
        ctx.fillText("MAD QUEEN 👑", width * 0.45, height * 0.85);
        ctx.fillStyle = '#1B1B24';
        ctx.font = '900 9px monospace';
        ctx.fillText("ART 1982", width * 0.1, height * 0.9);
        ctx.restore();
        break;
      }

      case 'filter_cubism': {
        const cellSize = Math.max(16, Math.round(50 - intensity * 30));
        const offsetMax = secondParam * 20;
        const shadeVar = thirdParam * 50;

        ctx.save();
        for (let x = 0; x < width; x += cellSize) {
          for (let y = 0; y < height; y += cellSize) {
            const cx = x + cellSize / 2;
            const cy = y + cellSize / 2;

            const ox = Math.min(width - 1, Math.max(0, Math.round(cx + (Math.random() - 0.5) * offsetMax)));
            const oy = Math.min(height - 1, Math.max(0, Math.round(cy + (Math.random() - 0.5) * offsetMax)));

            const pixel = ctx.getImageData(ox, oy, 1, 1).data;
            let r = pixel[0];
            let g = pixel[1];
            let b = pixel[2];

            const shade = (Math.random() - 0.5) * shadeVar;
            r = Math.min(255, Math.max(0, r + shade));
            g = Math.min(255, Math.max(0, g + shade));
            b = Math.min(255, Math.max(0, b + shade));

            ctx.fillStyle = `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
            ctx.strokeStyle = `rgba(27,27,36,${0.1 + secondParam * 0.2})`;
            ctx.lineWidth = 1;

            ctx.beginPath();
            if ((x + y) % (cellSize * 2) === 0) {
              ctx.moveTo(x, y);
              ctx.lineTo(x + cellSize, y);
              ctx.lineTo(x, y + cellSize);
            } else {
              ctx.moveTo(x + cellSize, y + cellSize);
              ctx.lineTo(x + cellSize, y);
              ctx.lineTo(x, y + cellSize);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
        break;
      }

      case 'filter_expressionism': {
        const strokeCount = Math.round(15 + intensity * 40);
        const strokeSize = Math.max(8, Math.round(30 - secondParam * 20));

        const origCanvas = document.createElement('canvas');
        origCanvas.width = width;
        origCanvas.height = height;
        const origCtx = origCanvas.getContext('2d');
        if (origCtx && canvasRef.current) {
          origCtx.drawImage(canvasRef.current, 0, 0);

          ctx.save();
          ctx.filter = `saturate(${1.4 + intensity * 1.5}) hue-rotate(${secondParam * 45}deg) contrast(${1 + thirdParam * 0.3})`;
          ctx.drawImage(origCanvas, 0, 0);
          ctx.restore();

          ctx.save();
          for (let i = 0; i < strokeCount; i++) {
            const sx = Math.floor(Math.random() * width);
            const sy = Math.floor(Math.random() * height);
            const pixel = origCtx.getImageData(sx, sy, 1, 1).data;

            let r = pixel[0] * 1.2;
            let g = pixel[1] * 0.8;
            let b = pixel[2] * 1.3;

            ctx.strokeStyle = `rgba(${Math.min(255, Math.round(r))}, ${Math.min(255, Math.round(g))}, ${Math.min(255, Math.round(b))}, ${0.65 + thirdParam * 0.3})`;
            ctx.lineWidth = 2 + Math.random() * strokeSize;
            ctx.lineCap = 'round';

            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(
              sx + (Math.random() - 0.5) * 40,
              sy + (Math.random() - 0.5) * 40,
              sx + (Math.random() - 0.5) * 80,
              sy + (Math.random() - 0.5) * 80
            );
            ctx.stroke();
          }
          ctx.restore();
        }
        break;
      }

      case 'filter_book_mosaic': {
        const gridW = Math.max(10, Math.round(45 - intensity * 25));
        const gridH = Math.round(gridW * (height / width));
        const tileW = width / gridW;
        const tileH = height / gridH;
        const tint = secondParam * 0.4;

        const origCanvas = document.createElement('canvas');
        origCanvas.width = width;
        origCanvas.height = height;
        const origCtx = origCanvas.getContext('2d');
        if (origCtx && canvasRef.current) {
          origCtx.drawImage(canvasRef.current, 0, 0);

          ctx.save();
          ctx.fillStyle = '#1b1b24';
          ctx.fillRect(0, 0, width, height);

          for (let gx = 0; gx < gridW; gx++) {
            for (let gy = 0; gy < gridH; gy++) {
              const tx = gx * tileW;
              const ty = gy * tileH;

              const pixel = origCtx.getImageData(
                Math.min(width - 1, Math.round(tx + tileW/2)),
                Math.min(height - 1, Math.round(ty + tileH/2)),
                1, 1
              ).data;

              const r = pixel[0];
              const g = pixel[1];
              const b = pixel[2];
              const br = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

              let bookCoverColor = '#FFFFFF';
              let bookTitle = 'KAX';
              if (br < 0.25) {
                bookCoverColor = '#1b1b24';
                bookTitle = 'EDGAR';
              } else if (br < 0.5) {
                bookCoverColor = '#e5484d';
                bookTitle = 'ORWELL';
              } else if (br < 0.75) {
                bookCoverColor = '#f5a947';
                bookTitle = 'DADA';
              } else {
                bookCoverColor = '#b4b6f0';
                bookTitle = 'FINE';
              }

              ctx.fillStyle = bookCoverColor;
              ctx.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);

              ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${tint})`;
              ctx.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);

              ctx.fillStyle = 'rgba(255,255,255,0.2)';
              ctx.fillRect(tx + 1, ty + 1, 1.5, tileH - 2);

              if (tileW > 20) {
                ctx.fillStyle = br < 0.25 || br < 0.5 ? '#FFFFFF' : '#1b1b24';
                ctx.font = 'bold 5px monospace';
                ctx.fillText(bookTitle, tx + 3, ty + tileH - 4);
              }
            }
          }
          ctx.restore();
        }
        break;
      }

      case 'filter_collage': {
        const contrastFactor = 1.5 + intensity * 0.5;

        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          let r = data[i];
          let g = data[i+1];
          let b = data[i+2];

          r = ((r / 255 - 0.5) * contrastFactor + 0.5) * 255;
          g = ((g / 255 - 0.5) * contrastFactor + 0.5) * 255;
          b = ((b / 255 - 0.5) * contrastFactor + 0.5) * 255;

          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          r = gray * (0.8 + thirdParam * 0.2) + r * (0.2 - thirdParam * 0.2);
          g = gray * (0.8 + thirdParam * 0.2) + g * (0.2 - thirdParam * 0.2);
          b = gray * (0.8 + thirdParam * 0.2) + b * (0.2 - thirdParam * 0.2);

          data[i] = Math.min(255, Math.max(0, r));
          data[i+1] = Math.min(255, Math.max(0, g));
          data[i+2] = Math.min(255, Math.max(0, b));
        }
        ctx.putImageData(imgData, 0, 0);

        ctx.save();
        const ransomLetters = ['R', 'E', 'T', 'R', 'O'];
        const totalW = ransomLetters.length * 15;
        let startX = (width - totalW) / 2;

        ransomLetters.forEach((char, idx) => {
          ctx.fillStyle = idx % 2 === 0 ? '#1b1b24' : '#e5484d';
          ctx.fillRect(startX, 12, 12, 14);
          ctx.strokeStyle = '#FFFFFF';
          ctx.strokeRect(startX, 12, 12, 14);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 9px Georgia, serif';
          ctx.fillText(char, startX + 2, 22);
          startX += 15;
        });

        ctx.fillStyle = 'rgba(235, 230, 215, 0.45)';
        ctx.fillRect(8, height - 25, width - 16, 16);
        ctx.fillStyle = '#1b1b24';
        ctx.font = 'italic 6px serif';
        ctx.fillText("DAILY REPORT: GENERATIVE ART GROWS IN POPULARITY...", 12, height - 15);
        ctx.restore();
        break;
      }
      default:
        break;
    }
  };

  React.useEffect(() => {
    let animationFrameId: number;
    
    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      let source: HTMLVideoElement | HTMLImageElement | null = null;
      let isSourceReady = false;

      if (isWebcamActive) {
        source = videoRef.current;
        if (source && (source as HTMLVideoElement).readyState >= 2) {
          isSourceReady = true;
        }
      } else {
        source = imageRef.current;
        if (source && (source as HTMLImageElement).complete && (source as HTMLImageElement).naturalWidth > 0) {
          isSourceReady = true;
        }
      }

      if (isSourceReady && source) {
        let targetWidth = 480;
        let targetHeight = 360;

        if (aspectRatio === '1:1') {
          targetWidth = 400;
          targetHeight = 400;
        } else if (aspectRatio === '16:9') {
          targetWidth = 640;
          targetHeight = 360;
        }

        if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
          canvas.width = targetWidth;
          canvas.height = targetHeight;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const sWidth = isWebcamActive ? (source as HTMLVideoElement).videoWidth : (source as HTMLImageElement).naturalWidth;
        const sHeight = isWebcamActive ? (source as HTMLVideoElement).videoHeight : (source as HTMLImageElement).naturalHeight;

        const sAspectRatio = sWidth / sHeight;
        const cAspectRatio = canvas.width / canvas.height;

        let drawWidth = sWidth;
        let drawHeight = sHeight;
        let sx = 0;
        let sy = 0;

        if (sAspectRatio > cAspectRatio) {
          drawWidth = sHeight * cAspectRatio;
          sx = (sWidth - drawWidth) / 2;
        } else {
          drawHeight = sWidth / cAspectRatio;
          sy = (sHeight - drawHeight) / 2;
        }

        ctx.drawImage(source, sx, sy, drawWidth, drawHeight, 0, 0, canvas.width, canvas.height);
        applyGenerativeFilter(ctx, canvas.width, canvas.height);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isWebcamActive, selectedScene, aspectRatio, filter, params]);

  const handleParamChange = (index: number, val: number) => {
    const updated = [...params];
    updated[index].currentValue = val;
    setParams(updated);
  };

  // Triggering the shutter
  const handleShutterClick = async () => {
    if (filter.isPremium && !isPremiumUser) {
      onPremiumTrigger();
      return;
    }

    // Trigger physical haptic feedback
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch (e) {
      console.warn("Haptic feedback failed (not running on mobile or plugin issue):", e);
    }

    // Trigger flash animation
    setIsShutterFlashing(true);
    setTimeout(() => setIsShutterFlashing(false), 200);

    const sceneImgUrl = isWebcamActive ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600' : selectedScene.url;

    const capturedDataUrl = canvasRef.current ? canvasRef.current.toDataURL('image/jpeg', 0.95) : sceneImgUrl;

    // Check if cloud-processing filter is triggered
    const isCloudFilter = filter.id === 'filter_basquiat' || filter.id === 'filter_book_mosaic' || filter.id === 'filter_cubism';

    if (isCloudFilter) {
      if (!isOnline) {
        alert("Offline Error: Filter ini membutuhkan koneksi internet untuk memproses generative art di Cloud AI!");
        return;
      }

      setIsProcessingAI(true);
      setAiProgress(10);
      
      const interval = setInterval(() => {
        setAiProgress(p => {
          if (p >= 90) {
            clearInterval(interval);
            return 90;
          }
          return p + 25;
        });
      }, 700);

      setTimeout(() => {
        clearInterval(interval);
        setAiProgress(100);
        setTimeout(() => {
          setIsProcessingAI(false);
          setCapturedPreview(capturedDataUrl);
        }, 300);
      }, 2500);

    } else {
      // Instant on-device capture
      setCapturedPreview(capturedDataUrl);
    }
  };

  const handleSavePhoto = async () => {
    if (!capturedPreview) return;

    let finalImageUrl = capturedPreview;

    // If it's a data URL, save it natively on Android
    if (capturedPreview.startsWith('data:image')) {
      try {
        const fileName = `KameraX_${Date.now()}.jpg`;
        const base64Data = capturedPreview.split(',')[1];
        
        // 1. Write file to standard Cache directory temporarily
        const fileResult = await Filesystem.writeFile({
          path: fileName,
          data: base64Data,
          directory: Directory.Cache
        });

        // 2. Save image to Android gallery album (DCIM/KameraX)
        try {
          await Media.savePhoto({
            path: fileResult.uri,
            albumName: 'KameraX'
          });
          console.log("Gambar berhasil disimpan ke DCIM/KameraX menggunakan Media plugin");
        } catch (mediaErr) {
          console.warn("Media plugin failed, falling back to direct Filesystem write:", mediaErr);
          // Fallback: Write directly to Documents/Pictures/KameraX folder
          await Filesystem.writeFile({
            path: `Pictures/KameraX/${fileName}`,
            data: base64Data,
            directory: Directory.Documents,
            recursive: true
          });
        }
        
        finalImageUrl = fileResult.uri;
      } catch (err) {
        console.error("Gagal menyimpan ke galeri Android native:", err);
      }
    }

    const workId = `work_${Math.floor(Math.random() * 899999 + 100000)}`;
    const newWork: CapturedWork = {
      id: workId,
      filterId: filter.id,
      filterName: filter.name,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' - Today',
      imageUrl: finalImageUrl,
      intensity: params[0]?.currentValue || 50,
      parameters: params.map(p => ({ name: p.name, value: p.currentValue }))
    };

    onPhotoCaptured(newWork);
    setCapturedPreview(null);
  };

  // Custom simulation styling classes or inline styles based on filter parameters
  const getFilterStyle = () => {
    let styles: React.CSSProperties = {};
    const intensity = (params[0]?.currentValue ?? 50) / 100;
    const secondParam = (params[1]?.currentValue ?? 50) / 100;
    const thirdParam = (params[2]?.currentValue ?? 50) / 100;

    switch (filter.id) {
      case 'filter_retro_film':
        // Warm retro gradient
        styles.filter = `contrast(${1 + intensity * 0.4}) saturate(${1 + secondParam * 0.5}) sepia(${0.3 + thirdParam * 0.4})`;
        break;
      case 'filter_expressionism':
        // Extremely vibrant and slightly painterly blurred overlay
        styles.filter = `saturate(${1.2 + intensity * 1.5}) hue-rotate(${secondParam * 45}deg) contrast(${1 + thirdParam * 0.3})`;
        break;
      case 'filter_basquiat':
        // Raw high contrast
        styles.filter = `contrast(${1.3 + intensity * 0.8}) saturate(${0.7 + secondParam * 0.5}) brightness(${0.9 + thirdParam * 0.2})`;
        break;
      case 'filter_cubism':
        // Geometric tone shift
        styles.filter = `hue-rotate(${intensity * 90}deg) contrast(${1 + secondParam * 0.5}) brightness(${0.85 + thirdParam * 0.3})`;
        break;
      case 'filter_book_mosaic':
        // Mapped brightness pixelation
        styles.filter = `contrast(${1.1 + intensity * 0.4}) saturate(${secondParam * 0.8})`;
        break;
      case 'filter_collage':
        styles.filter = `contrast(${1.5 + intensity * 0.5}) grayscale(${thirdParam > 0.6 ? 1 : 0.2})`;
        break;
      default:
        break;
    }
    return styles;
  };

  // Trigger native settings/request permission
  const simulateGrantPermission = () => {
    requestPermission();
  };

  // Render Permission Denied State
  if (cameraPermission === 'denied' || !hasPermission) {
    return (
      <div id="camera-denied-view" className="flex flex-col items-center justify-center py-12 px-6 text-center animate-fade-in bg-[#1B1B24] rounded-lg text-white min-h-[480px]">
        <div className="w-16 h-16 bg-status-error/15 text-status-error rounded-circle flex items-center justify-center mb-4 border border-status-error/30 animate-pulse">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold font-sans">Akses Kamera Dibatasi</h3>
        <p className="text-xs text-text-muted mt-2 max-w-xs leading-relaxed">
          Kamera X membutuhkan izin kamera untuk merekam filter Generative Art secara real-time. Tenang, privasimu aman bersama kami!
        </p>
        <button
          onClick={simulateGrantPermission}
          className="mt-6 px-6 py-2.5 bg-accent-primary hover:bg-accent-primary/95 text-[#1B1B24] font-bold text-xs rounded-pill shadow-low transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          Buka Pengaturan & Izinkan
        </button>
        <span className="text-[9px] text-text-muted mt-3 font-mono">System Camera Permission request</span>
      </div>
    );
  }

  return (
    <div id="camera-tab-view" className="space-y-4 animate-fade-in">
      
      {/* Captured Image Preview Modal Overlay */}
      {capturedPreview && (
        <div className="fixed inset-0 z-50 bg-[#1B1B24] flex flex-col justify-between p-5 text-white animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-widest text-accent-warm">Preview Hasil Karya</span>
            <span className="text-xs font-semibold px-2 py-0.5 bg-white/10 rounded-pill">{filter.name}</span>
          </div>

          {/* Large Image Frame styled like a Polaroid */}
          <div className="my-auto max-w-sm mx-auto bg-white p-3 pb-8 rounded-xs text-[#1B1B24] shadow-high rotate-1 hover:rotate-0 transition-transform duration-300">
            <div className="aspect-square bg-[#1B1B24] rounded-xs overflow-hidden relative border">
              <img
                src={capturedPreview}
                alt="Captured Art"
                className="w-full h-full object-cover"
                style={getFilterStyle()}
                referrerPolicy="no-referrer"
              />
              
              {/* Basquiat scribbles on captured frame */}
              {filter.id === 'filter_basquiat' && (
                <div className="absolute inset-0 pointer-events-none border border-red-500/30">
                  <span className="absolute top-4 left-6 text-[10px] font-mono text-red-500/80 uppercase font-extrabold rotate-[-12deg] bg-yellow-300 px-1.5 py-0.5">MAD QUEEN 👑</span>
                  <span className="absolute bottom-6 right-6 text-[11px] font-mono text-[#1B1B24] font-black rotate-[8deg] bg-white px-1">ART 1982</span>
                  <svg className="absolute inset-0 w-full h-full text-red-500/40" viewBox="0 0 100 100">
                    <path d="M10,15 L90,15 M15,10 L15,90 M85,15 L85,85" stroke="currentColor" strokeWidth="0.8" fill="none" />
                  </svg>
                </div>
              )}

              {/* Cubist grid on captured frame */}
              {filter.id === 'filter_cubism' && (
                <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-40">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div key={i} className="border border-white/45 backdrop-invert-[5%] backdrop-hue-rotate-15" />
                  ))}
                </div>
              )}

              {/* Book mosaic overlay representation */}
              {filter.id === 'filter_book_mosaic' && (
                <div className="absolute inset-0 pointer-events-none grid grid-cols-12 grid-rows-12 gap-[1px] opacity-75">
                  {Array.from({ length: 144 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-xs border-[0.5px] border-white/20"
                      style={{
                        backgroundColor: i % 4 === 0 ? '#B4B6F0' : i % 5 === 0 ? '#F5A947' : i % 3 === 0 ? '#1B1B24' : '#8A8AA3',
                        opacity: 0.6 + (i % 5) * 0.1
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Retro Film Lightleak overlay */}
              {filter.id === 'filter_retro_film' && (
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-red-500/35 via-orange-400/10 to-transparent mix-blend-screen" />
              )}
            </div>

            {/* Caption Area representing Dazz Cam film stamps */}
            <div className="pt-3.5 flex items-center justify-between px-1.5">
              <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#1B1B24]">KAX_{filter.id.split('_')[1]?.toUpperCase()}</span>
              <span className="font-mono text-[9px] text-[#8A8AA3]">05 JUL 2026</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <button
                id="btn-discard-preview"
                onClick={() => setCapturedPreview(null)}
                className="py-3 bg-white/10 hover:bg-white/15 text-white rounded-pill text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Buang Foto</span>
              </button>
              <button
                id="btn-save-preview"
                onClick={handleSavePhoto}
                className="py-3 bg-accent-primary hover:bg-accent-primary/95 text-[#1B1B24] rounded-pill text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-low font-sans"
              >
                <Check className="w-4 h-4" />
                <span>Simpan Karya</span>
              </button>
            </div>
            <p className="text-[10px] text-text-muted text-center leading-relaxed">
              *Foto akan disimpan secara aman di sandboxed tab "Karya Saya" dan terdaftar ke dalam streak pemakaian Anda.
            </p>
          </div>
        </div>
      )}

      {/* Cloud AI Process Loader Overlay */}
      {isProcessingAI && (
        <div className="fixed inset-0 z-50 bg-[#1B1B24]/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-white text-center animate-fade-in">
          <div className="p-4 bg-accent-primary/10 rounded-circle border border-accent-primary/25 mb-4 relative">
            <Loader2 className="w-10 h-10 text-accent-primary animate-spin" />
            <Sparkles className="w-4 h-4 text-accent-warm absolute top-2 right-2 animate-bounce" />
          </div>
          <h3 className="text-md font-bold font-sans">Memproses di Server Cloud GPU...</h3>
          <p className="text-xs text-text-muted mt-1 max-w-xs leading-relaxed">
            Filter <strong className="text-white">{filter.name}</strong> menggunakan model difusi generative art yang membutuhkan rendering asinkron.
          </p>
          
          {/* Custom micro progress bar */}
          <div className="w-56 bg-white/10 h-2 rounded-pill overflow-hidden mt-6 border border-white/5">
            <div
              className="bg-accent-warm h-full transition-all duration-300 rounded-pill"
              style={{ width: `${aiProgress}%` }}
            />
          </div>
          <span className="text-[10px] font-mono mt-2 text-accent-warm">{aiProgress}% Selesai</span>

          <button
            onClick={() => setIsProcessingAI(false)}
            className="mt-8 text-xs text-text-muted hover:text-white underline cursor-pointer"
          >
            Batalkan & Kembali
          </button>
        </div>
      )}

      {/* 1. Camera Frame Viewport Container */}
      <div className="bg-[#1B1B24] p-3 rounded-lg border border-border-subtle/30 shadow-medium relative overflow-hidden">
        
        {/* Shutter flash overlay effect */}
        {isShutterFlashing && (
          <div className="absolute inset-0 bg-white z-40 animate-flash" />
        )}

        {/* Viewfinder Top Control Strip */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5 relative z-20">
          {/* Source switch: Webcam vs Scenes */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsWebcamActive(!isWebcamActive)}
              className={`px-3 py-1 rounded-pill text-[10px] font-bold tracking-wider transition-all cursor-pointer ${
                isWebcamActive
                  ? 'bg-accent-primary text-[#1B1B24]'
                  : 'bg-white/10 text-white'
              }`}
            >
              {isWebcamActive ? 'LIVE WEBCAM' : 'PREVIEW SCENE'}
            </button>

            {!isWebcamActive && (
              <select
                value={selectedScene.id}
                onChange={(e) => {
                  const s = MOCK_SCENES.find(x => x.id === e.target.value);
                  if (s) setSelectedScene(s);
                }}
                className="bg-white/15 hover:bg-white/20 text-white text-[10px] font-semibold py-1 px-2.5 rounded-pill focus:outline-none border-none cursor-pointer"
              >
                {MOCK_SCENES.map(s => (
                  <option key={s.id} value={s.id} className="text-text-primary bg-white">{s.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* Quick tool buttons */}
          <div className="flex items-center gap-1">
            {/* Grid overlay toggle */}
            <button
              onClick={() => setShowGrid(!showGrid)}
              title="Toggle Grid Lines"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${showGrid ? 'bg-accent-warm/25 text-accent-warm' : 'text-text-muted hover:text-white'}`}
            >
              <Grid3X3 className="w-4 h-4" />
            </button>

            {/* Flash Toggle */}
            <button
              onClick={() => setFlashOn(!flashOn)}
              title="Toggle Simulated Flash"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${flashOn ? 'bg-accent-warm/25 text-accent-warm' : 'text-text-muted hover:text-white'}`}
            >
              {flashOn ? <Zap className="w-4 h-4" /> : <ZapOff className="w-4 h-4" />}
            </button>

            {/* Aspect ratio toggles */}
            <button
              onClick={() => setAspectRatio(aspectRatio === '1:1' ? '4:3' : aspectRatio === '4:3' ? '16:9' : '1:1')}
              title="Change Aspect Ratio"
              className="px-2 py-1 text-[9px] font-mono font-bold bg-white/10 hover:bg-white/15 text-white rounded-md cursor-pointer transition-colors"
            >
              {aspectRatio}
            </button>
          </div>
        </div>

        {/* The Viewfinder Box */}
        <div
          className={`relative bg-black border border-white/5 rounded-md overflow-hidden mx-auto transition-all duration-300 flex items-center justify-center ${
            aspectRatio === '1:1'
              ? 'aspect-square max-w-sm'
              : aspectRatio === '4:3'
              ? 'aspect-[4/3] max-w-sm'
              : 'aspect-[16/9] w-full'
          }`}
        >
          {/* Standard 3x3 Composition Grid Overlay */}
          {showGrid && (
            <div className="absolute inset-0 pointer-events-none z-20 grid grid-cols-3 grid-rows-3">
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-white/25" />
              <div className="border-r border-white/25" />
              <div className="border-none" />
            </div>
          )}

          {/* Flash simulated bulb in viewfinder */}
          {flashOn && (
            <div className="absolute top-2 right-2 w-2 h-2 rounded-circle bg-accent-warm z-30 animate-ping" />
          )}

          {/* Viewfinder Content Rendering Engine */}
          <div className="w-full h-full relative z-10 flex items-center justify-center overflow-hidden">
            {/* The primary visible element is the canvas rendering the filter effect */}
            <canvas ref={canvasRef} className="w-full h-full object-cover" />

            {/* Hidden source video and image elements for frame capture */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              style={{ display: 'none' }}
            />
            <img
              ref={imageRef}
              src={selectedScene.url}
              alt={selectedScene.name}
              style={{ display: 'none' }}
              crossOrigin="anonymous"
              referrerPolicy="no-referrer"
            />

            {/* ART FILTER LIVE OVERLAYS (Simulated high-fidelity effects) */}
            
            {/* Basquiat scribbles on live viewfinder */}
            {filter.id === 'filter_basquiat' && (
              <div className="absolute inset-0 pointer-events-none border border-red-500/20 z-20">
                <span className="absolute top-2 left-3 text-[8px] font-mono text-red-500/80 uppercase font-black rotate-[-6deg] bg-yellow-300 px-1 py-0.2 select-none">CROWN QUEEN</span>
                <span className="absolute bottom-4 right-3 text-[9px] font-mono text-[#1B1B24] font-black rotate-[4deg] bg-white px-1 select-none">ART 1982</span>
                <svg className="absolute inset-0 w-full h-full text-red-500/20" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M5,10 L95,10 M10,5 L10,95" stroke="currentColor" strokeWidth="0.5" fill="none" />
                </svg>
              </div>
            )}

            {/* Cubist facet tiles on live viewfinder */}
            {filter.id === 'filter_cubism' && (
              <div className="absolute inset-0 pointer-events-none grid grid-cols-4 grid-rows-3 opacity-30 z-20">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div
                    key={i}
                    className="border border-white/30 backdrop-invert-[3%] backdrop-hue-rotate-15"
                    style={{
                      transform: `rotate(${(i % 3) * 2}deg) scale(${1 + (i % 2) * 0.01})`
                    }}
                  />
                ))}
              </div>
            )}

            {/* Book mosaic miniature layout on live viewfinder */}
            {filter.id === 'filter_book_mosaic' && (
              <div className="absolute inset-0 pointer-events-none grid grid-cols-8 grid-rows-8 gap-[1px] opacity-50 z-20">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-xs border-[0.5px] border-white/10"
                    style={{
                      backgroundColor: i % 3 === 0 ? '#B4B6F0' : i % 5 === 0 ? '#F5A947' : '#1B1B24',
                      opacity: 0.5 + (i % 3) * 0.1
                    }}
                  />
                ))}
              </div>
            )}

            {/* Retro sepia tint/grain or light leak on live viewfinder */}
            {filter.id === 'filter_retro_film' && (
              <div className="absolute inset-0 pointer-events-none z-20">
                {/* Simulated Warm color light leak */}
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 via-transparent to-orange-400/10 mix-blend-screen" />
                {/* Vignette */}
                <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_50%,rgba(0,0,0,0.65)_100%)]" />
                {/* Grain Animation */}
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&q=10&w=10')] bg-repeat opacity-12 mix-blend-overlay animate-pulse" />
              </div>
            )}

            {/* Magazine Collage ransom letter stamp overlay */}
            {filter.id === 'filter_collage' && (
              <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 select-none">
                <div className="flex gap-1.5 self-center mt-4">
                  {['R','E','T','R','O'].map((char, i) => (
                    <span key={i} className="px-1.5 py-0.5 bg-black text-white font-mono text-xs font-bold rounded-xs border border-white/20 transform rotate-2">
                      {char}
                    </span>
                  ))}
                </div>
                <div className="w-full h-[0.5px] bg-black/25 my-auto" />
              </div>
            )}
          </div>

          {/* Floating HUD info indicator for selected filter */}
          <div className="absolute bottom-3 left-3 z-30 flex items-center gap-1.5 bg-black/60 text-white px-2 py-1 rounded-sm backdrop-blur-xs text-[10px] uppercase font-mono tracking-wider border border-white/10">
            <Sparkles className="w-3 h-3 text-accent-warm animate-spin" style={{ animationDuration: '6s' }} />
            <span>{filter.name}</span>
            {filter.isPremium && (
              <span className="text-[8px] bg-accent-warm text-[#1B1B24] px-1 font-bold rounded-sm shrink-0">PRO</span>
            )}
          </div>
          
          {/* Simulated resolution badge */}
          <span className="absolute bottom-3 right-3 z-30 font-mono text-[9px] text-white/50">
            {aspectRatio === '1:1' ? '3024 × 3024 px' : aspectRatio === '4:3' ? '4032 × 3024 px' : '3840 × 2160 px'}
          </span>
        </div>

        {/* Visual Scene credits in viewfinder */}
        {!isWebcamActive && (
          <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#8A8AA3] px-1">
            <span>Scenario Preview Scene</span>
            <span>By Unsplash ({selectedScene.author})</span>
          </div>
        )}
      </div>

      {/* 2. Intensity Slider Panel */}
      <div className="bg-surface-card border border-border-subtle p-3 rounded-lg shadow-none">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-text-primary flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-accent-primary" />
            <span>Pengaturan Intensitas</span>
          </span>
          <button
            onClick={() => setIsSlidersPanelOpen(!isSlidersPanelOpen)}
            className="text-[11px] text-accent-primary font-bold hover:underline cursor-pointer"
          >
            {isSlidersPanelOpen ? 'Sembunyikan' : 'Tampilkan'}
          </button>
        </div>

        {isSlidersPanelOpen && (
          <div className="space-y-3.5 pt-1.5 border-t border-border-subtle/50">
            {params.map((p, index) => (
              <div key={p.name} className="space-y-1 text-left">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-text-primary">{p.name}</span>
                  <span className="font-mono text-[11px] text-accent-primary font-bold">
                    {p.currentValue}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-text-muted font-mono">{p.min}</span>
                  <input
                    id={`slider-${p.name.toLowerCase().replace(/ /g, '-')}`}
                    type="range"
                    min={p.min}
                    max={p.max}
                    value={p.currentValue}
                    onChange={(e) => handleParamChange(index, parseInt(e.target.value))}
                    className="flex-1 accent-accent-primary h-1.5 bg-border-subtle rounded-pill appearance-none cursor-pointer"
                  />
                  <span className="text-[10px] text-text-muted font-mono">{p.max}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Core Shutter Controls Area */}
      <div className="flex items-center justify-between gap-4 py-2 px-1">
        
        {/* Gallery Importer Button */}
        <div className="w-14 flex flex-col items-center gap-1">
          <label className="w-11 h-11 bg-surface-card hover:bg-bg-primary text-text-primary border-2 border-border-subtle hover:border-accent-primary rounded-circle flex items-center justify-center shadow-low hover:scale-105 active:scale-95 transition-all cursor-pointer">
            <FolderOpen className="w-5 h-5 text-text-muted hover:text-text-primary" />
            <input
              id="file-import-camera"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const url = URL.createObjectURL(e.target.files[0]);
                  setCapturedPreview(url);
                }
              }}
            />
          </label>
          <span className="text-[9px] font-bold text-text-muted">Import Foto</span>
        </div>

        {/* Shutter Button with outer rings */}
        <div className="relative flex items-center justify-center">
          <div className="absolute w-20 h-20 rounded-circle border-4 border-accent-primary/25 animate-ping" style={{ animationDuration: '3s' }} />
          <button
            id="shutter-button"
            onClick={handleShutterClick}
            className="w-16 h-16 rounded-circle bg-white border-4 border-accent-primary flex items-center justify-center shadow-medium hover:scale-95 active:scale-90 transition-all cursor-pointer relative group"
            title="Take Photo"
          >
            {/* Inner adorable yellow dot representation */}
            <div className="w-11 h-11 rounded-circle bg-accent-warm group-hover:scale-105 transition-transform" />
          </button>
        </div>

        {/* Switch Live Stream Button */}
        <div className="w-14 flex flex-col items-center gap-1">
          <button
            id="btn-flip-stream-mode"
            onClick={() => setIsWebcamActive(!isWebcamActive)}
            className="w-11 h-11 bg-surface-card hover:bg-bg-primary text-text-primary border-2 border-border-subtle hover:border-accent-primary rounded-circle flex items-center justify-center shadow-low hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <RotateCw className="w-5 h-5 text-text-muted" />
          </button>
          <span className="text-[9px] font-bold text-text-muted">
            {isWebcamActive ? 'Ganti Scene' : 'Ganti Live'}
          </span>
        </div>

      </div>
    </div>
  );
}
