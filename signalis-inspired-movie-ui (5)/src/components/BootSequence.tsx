import { useState, useEffect, useCallback, useRef } from 'react';
import {
  runFullDetection,
  setDeviceTier,
  TIER_CONFIG,
  type DeviceTier,
} from '../hooks/useDeviceCapability';

interface ScanLine {
  label: string;
  value: string;
  barWidth: number;
  barColor: string;
}

export default function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<'scanning' | 'selecting' | 'loading'>('scanning');
  const [scanLines, setScanLines] = useState<ScanLine[]>([]);
  const [detectedTier, setDetectedTier] = useState<DeviceTier>('medium');
  const [selectedTier, setSelectedTier] = useState<DeviceTier | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [rawInfo, setRawInfo] = useState<{
    cpuCores: number | null;
    memory: number | null;
    networkType: string | null;
    fps: number | null;
    gpuRenderer: string | null;
  }>({ cpuCores: null, memory: null, networkType: null, fps: null, gpuRenderer: null });
  const scanCompleteRef = useRef(false);

  // ─── Phase 1: Scanning ─────────────────────────────
  useEffect(() => {
    if (scanCompleteRef.current) return;
    scanCompleteRef.current = true;

    async function scan() {
      const { deviceInfo, detectedTier: tier } = await runFullDetection();
      setDetectedTier(tier);
      setSelectedTier(tier);
      setRawInfo({
        cpuCores: deviceInfo.cpuCores,
        memory: deviceInfo.memory,
        networkType: deviceInfo.networkType,
        fps: deviceInfo.fps,
        gpuRenderer: deviceInfo.gpuRenderer,
      });

      // Build scan lines one by one with delays
      const addLine = (line: ScanLine, delay: number) =>
        new Promise<void>((resolve) => {
          setTimeout(() => {
            setScanLines((prev) => [...prev, line]);
            resolve();
          }, delay);
        });

      // CPU
      const cpuBar = deviceInfo.cpuCores
        ? deviceInfo.cpuCores >= 8 ? 100 : deviceInfo.cpuCores >= 4 ? 60 : 30
        : 50;
      await addLine({
        label: 'CPU',
        value: deviceInfo.cpuCores ? `${deviceInfo.cpuCores} CORES` : 'UNKNOWN',
        barWidth: cpuBar,
        barColor: cpuBar >= 80 ? '#00E400' : cpuBar >= 50 ? '#FFB800' : '#E4002B',
      }, 400);

      // RAM
      const ramBar = deviceInfo.memory
        ? deviceInfo.memory >= 8 ? 100 : deviceInfo.memory >= 4 ? 60 : 30
        : 50;
      await addLine({
        label: 'RAM',
        value: deviceInfo.memory ? `${deviceInfo.memory} GB` : 'UNKNOWN',
        barWidth: ramBar,
        barColor: ramBar >= 80 ? '#00E400' : ramBar >= 50 ? '#FFB800' : '#E4002B',
      }, 300);

      // GPU
      const gpuShort = deviceInfo.gpuRenderer
        ? deviceInfo.gpuRenderer.length > 30
          ? deviceInfo.gpuRenderer.substring(0, 30) + '...'
          : deviceInfo.gpuRenderer
        : 'UNKNOWN';
      const gpuBar = deviceInfo.gpuRenderer
        ? deviceInfo.gpuRenderer.toLowerCase().includes('nvidia') ||
          deviceInfo.gpuRenderer.toLowerCase().includes('apple') ||
          deviceInfo.gpuRenderer.toLowerCase().includes('adreno 7')
          ? 90
          : deviceInfo.gpuRenderer.toLowerCase().includes('adreno 6') ||
            deviceInfo.gpuRenderer.toLowerCase().includes('mali-g7')
            ? 50
            : 40
        : 50;
      await addLine({
        label: 'GPU',
        value: gpuShort.toUpperCase(),
        barWidth: gpuBar,
        barColor: gpuBar >= 80 ? '#00E400' : gpuBar >= 50 ? '#FFB800' : '#E4002B',
      }, 350);

      // Network
      const netBar = deviceInfo.networkType === '4g' ? 100 : deviceInfo.networkType === '3g' ? 40 : 20;
      await addLine({
        label: 'NET',
        value: (deviceInfo.networkType ?? 'UNKNOWN').toUpperCase(),
        barWidth: netBar,
        barColor: netBar >= 80 ? '#00E400' : netBar >= 40 ? '#FFB800' : '#E4002B',
      }, 250);

      // FPS
      const fpsBar = deviceInfo.fps
        ? deviceInfo.fps >= 55 ? 100 : deviceInfo.fps >= 45 ? 70 : deviceInfo.fps >= 30 ? 40 : 20
        : 50;
      await addLine({
        label: 'FPS',
        value: deviceInfo.fps ? `${deviceInfo.fps} FPS` : 'SKIPPED',
        barWidth: fpsBar,
        barColor: fpsBar >= 80 ? '#00E400' : fpsBar >= 50 ? '#FFB800' : '#E4002B',
      }, 300);

      // Detection complete — transition to selection
      setTimeout(() => setPhase('selecting'), 600);
    }

    scan();
  }, []);

  // ─── Phase 3: Loading ──────────────────────────────
  const handleConfirm = useCallback(() => {
    if (!selectedTier) return;
    setPhase('loading');

    // Save tier
    setDeviceTier(selectedTier, {
      cpuCores: rawInfo.cpuCores,
      memory: rawInfo.memory,
      networkType: rawInfo.networkType,
      fps: rawInfo.fps,
      gpuRenderer: rawInfo.gpuRenderer,
    });

    // Animate progress bar
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(onComplete, 400);
      }
      setLoadProgress(Math.min(progress, 100));
    }, 150);
  }, [selectedTier, rawInfo, onComplete]);

  const handleSkip = useCallback(() => {
    const tier = selectedTier || detectedTier;
    setDeviceTier(tier, {
      cpuCores: rawInfo.cpuCores,
      memory: rawInfo.memory,
      networkType: rawInfo.networkType,
      fps: rawInfo.fps,
      gpuRenderer: rawInfo.gpuRenderer,
    });
    onComplete();
  }, [selectedTier, detectedTier, rawInfo, onComplete]);

  // ─── Render ────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] flex items-center justify-center p-4">
      {/* Corner brackets */}
      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-[#E4002B]/30" />
      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-[#E4002B]/30" />
      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-[#E4002B]/30" />
      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-[#E4002B]/30" />

      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-[#E4002B] text-[10px] tracking-[0.5em] mb-2">◈</div>
          <h1 className="text-[#E0E0E0] text-2xl md:text-3xl tracking-[0.4em] font-mono">
            SIGNALIS
          </h1>
          <div className="text-[#333333] text-[10px] tracking-[0.3em] mt-1">// ARCHIVE SYSTEM</div>
        </div>

        {/* ─── Phase 1: Scanning ─── */}
        {phase === 'scanning' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-2 h-2 bg-[#E4002B] animate-pulse" />
              <span className="text-[#666666] text-[10px] tracking-[0.3em]">
                SCANNING DEVICE...
              </span>
            </div>

            {/* Scan Lines */}
            <div className="space-y-3">
              {scanLines.map((line, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-[#444444] text-[10px] tracking-[0.2em] w-8 shrink-0 font-mono">
                    {line.label}
                  </span>
                  {/* Bar */}
                  <div className="flex-1 h-3 bg-[#111111] border border-[#1a1a1a] relative overflow-hidden">
                    <div
                      className="h-full transition-all duration-500"
                      style={{
                        width: `${line.barWidth}%`,
                        backgroundColor: line.barColor,
                        opacity: 0.6,
                      }}
                    />
                  </div>
                  {/* Value */}
                  <span className="text-[#B8B8B8] text-[10px] tracking-[0.15em] w-32 text-right truncate font-mono">
                    {line.value}
                  </span>
                </div>
              ))}
              {/* Blinking cursor while still scanning */}
              {scanLines.length < 5 && (
                <div className="flex items-center gap-3">
                  <span className="text-[#333333] text-[10px] w-8 shrink-0">·</span>
                  <div className="flex-1 h-3 bg-[#0d0d0d] border border-[#1a1a1a]" />
                  <span className="text-[#333333] text-[10px] w-32 text-right blink-cursor" />
                </div>
              )}
            </div>

            {/* Detected Tier Preview */}
            {scanLines.length >= 5 && (
              <div className="mt-6 pt-4 border-t border-[#1a1a1a]">
                <div className="flex items-center justify-between">
                  <span className="text-[#444444] text-[10px] tracking-[0.3em]">
                    DETECTED TIER
                  </span>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div
                        key={i}
                        className="w-3 h-3 border transition-colors duration-300"
                        style={{
                          borderColor: i < TIER_CONFIG[detectedTier].bars ? TIER_CONFIG[detectedTier].color : '#222222',
                          backgroundColor: i < TIER_CONFIG[detectedTier].bars ? TIER_CONFIG[detectedTier].color + '33' : 'transparent',
                        }}
                      />
                    ))}
                    <span
                      className="text-[11px] tracking-[0.3em] ml-2"
                      style={{ color: TIER_CONFIG[detectedTier].color }}
                    >
                      {TIER_CONFIG[detectedTier].label}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── Phase 2: Tier Selection ─── */}
        {phase === 'selecting' && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 bg-[#00E400]" />
              <span className="text-[#666666] text-[10px] tracking-[0.3em]">
                SCAN COMPLETE — SELECT PERFORMANCE TIER
              </span>
            </div>

            {/* Recommended badge */}
            <div className="mb-4 p-3 border border-[#1a1a1a] bg-[#0d0d0d]">
              <div className="flex items-center gap-2">
                <span className="text-[#444444] text-[10px] tracking-[0.2em]">RECOMMENDED:</span>
                <span
                  className="text-[11px] tracking-[0.3em]"
                  style={{ color: TIER_CONFIG[detectedTier].color }}
                >
                  {TIER_CONFIG[detectedTier].label}
                </span>
                <span className="text-[#333333] text-[10px]">— {TIER_CONFIG[detectedTier].description}</span>
              </div>
            </div>

            {/* Tier options */}
            <div className="space-y-2">
              {(['high', 'medium', 'low', 'ultra_low'] as DeviceTier[]).map((tier) => {
                const config = TIER_CONFIG[tier];
                const isSelected = selectedTier === tier;
                const isRecommended = detectedTier === tier;

                return (
                  <button
                    key={tier}
                    onClick={() => setSelectedTier(tier)}
                    className={`w-full p-3 border text-left transition-all duration-200 ${
                      isSelected
                        ? 'border-[#E4002B] bg-[#E4002B]/5'
                        : 'border-[#1a1a1a] bg-[#0a0a0a] hover:border-[#333333]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {/* Tier bars */}
                        <div className="flex gap-1">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div
                              key={i}
                              className="w-2 h-2"
                              style={{
                                backgroundColor: i < config.bars ? config.color : '#1a1a1a',
                              }}
                            />
                          ))}
                        </div>
                        <span
                          className="text-[11px] tracking-[0.3em]"
                          style={{ color: isSelected ? config.color : '#666666' }}
                        >
                          {config.label}
                        </span>
                        {isRecommended && (
                          <span className="text-[8px] tracking-[0.2em] text-[#00E400] border border-[#00E400]/30 px-1.5 py-0.5">
                            RECOMMENDED
                          </span>
                        )}
                      </div>
                      {isSelected && (
                        <div className="text-[#E4002B] text-[10px]">◆</div>
                      )}
                    </div>
                    <div className="text-[#444444] text-[9px] tracking-[0.15em] mt-1 ml-7">
                      {config.description}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-3 mt-6">
              <button
                onClick={handleConfirm}
                className="flex-1 py-3 bg-[#E4002B] text-white text-[11px] tracking-[0.3em] hover:bg-[#E4002B]/80 transition-colors"
              >
                CONFIRM & ENTER ARCHIVE
              </button>
              <button
                onClick={handleSkip}
                className="px-4 py-3 border border-[#222222] text-[#444444] text-[10px] tracking-[0.3em] hover:border-[#E4002B]/50 hover:text-[#E4002B] transition-colors"
              >
                SKIP →
              </button>
            </div>
          </div>
        )}

        {/* ─── Phase 3: Loading ─── */}
        {phase === 'loading' && (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-2 h-2 bg-[#00E400]" />
              <span className="text-[#666666] text-[10px] tracking-[0.3em]">
                LOADING ARCHIVE DATA...
              </span>
            </div>

            {/* Progress bar */}
            <div className="h-2 bg-[#111111] border border-[#1a1a1a] mb-3">
              <div
                className="h-full bg-[#E4002B] transition-all duration-300"
                style={{ width: `${loadProgress}%` }}
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[#333333] text-[10px] tracking-[0.2em] font-mono">
                {Math.round(loadProgress)}%
              </span>
              <span className="text-[#333333] text-[10px] tracking-[0.2em]">
                TIER: {TIER_CONFIG[selectedTier || 'medium'].label}
              </span>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-[#1a1a1a]">
          <div className="flex items-center justify-between">
            <span className="text-[#222222] text-[9px] tracking-[0.3em]">
              SIGNALIS ARCHIVE v2.47.1
            </span>
            {phase !== 'loading' && (
              <button
                onClick={handleSkip}
                className="text-[#333333] text-[9px] tracking-[0.3em] hover:text-[#E4002B] transition-colors"
              >
                SKIP BOOT →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
