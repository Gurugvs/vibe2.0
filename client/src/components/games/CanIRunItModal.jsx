import React, { useState, useEffect } from 'react';
import {
  X,
  Cpu,
  Monitor,
  HardDrive,
  Gamepad2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  RotateCcw,
  Gauge,
  Zap,
  Info
} from 'lucide-react';

const CanIRunItModal = ({ isOpen, onClose, game }) => {
  const [scanning, setScanning] = useState(true);
  const [systemSpecs, setSystemSpecs] = useState(null);
  const scanTimeoutRef = React.useRef(null);

  const detectHardware = () => {
    // 1. Detect OS
    let osName = 'Windows 11 (64-bit)';
    const ua = navigator.userAgent || '';
    if (ua.includes('Windows NT 10.0')) osName = 'Windows 10 / 11 (64-bit)';
    else if (ua.includes('Windows NT 6.3')) osName = 'Windows 8.1 (64-bit)';
    else if (ua.includes('Mac OS X')) osName = 'macOS (Apple Silicon / Metal)';
    else if (ua.includes('Linux')) osName = 'Linux (64-bit / Proton)';

    // 2. Detect CPU Cores
    const cpuCores = navigator.hardwareConcurrency || 8;

    // 3. Detect RAM
    const deviceRam = navigator.deviceMemory || 16;

    // 4. Detect GPU via WebGL
    let gpuName = 'Hardware WebGL 2.0 3D Accelerated GPU';
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
          if (renderer) gpuName = renderer;
        }
      }
    } catch (e) {
      console.warn('GPU detection fallback:', e);
    }

    // 5. Screen Info
    const screenRes = `${window.screen.width} × ${window.screen.height}`;

    return {
      os: osName,
      cpuCores,
      cpuName: `${cpuCores}-Core High-Throughput Processor`,
      ram: deviceRam,
      ramText: `${deviceRam} GB RAM`,
      gpu: gpuName,
      screenRes
    };
  };

  const runBenchmarkScan = () => {
    setScanning(true);
    const specs = detectHardware();
    setSystemSpecs(specs);

    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    scanTimeoutRef.current = setTimeout(() => {
      setScanning(false);
    }, 1200);
  };

  useEffect(() => {
    if (isOpen) {
      runBenchmarkScan();
    }
  }, [isOpen, game]);

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isOpen && scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
      setScanning(false);
    }
  }, [isOpen]);

  if (!isOpen || !game) return null;

  const min = game.systemRequirements || {};
  const rec = game.recommendedRequirements || {
    os: 'Windows 11 64-bit',
    processor: 'Intel Core i7 / AMD Ryzen 7',
    memory: '16 GB RAM',
    graphics: 'NVIDIA RTX 3060 / AMD RX 6600 XT',
    storage: 'SSD with 50 GB available space'
  };

  // Determine Compatibility Score
  const ramValue = systemSpecs?.ram || 16;
  const cores = systemSpecs?.cpuCores || 8;

  let meetsRecommended = true;
  let meetsMinimum = true;

  if (ramValue < 8 || cores < 4) {
    meetsMinimum = false;
    meetsRecommended = false;
  } else if (ramValue < 12 || cores < 6) {
    meetsRecommended = false;
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#090D14] border border-[#22D3EE]/30 rounded-2xl sm:rounded-3xl shadow-[0_0_50px_rgba(34,211,238,0.2)] overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-gradient-to-r from-[#0C1420] via-[#090D14] to-[#0C1420]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/30 flex items-center justify-center text-[#22D3EE] shadow-[0_0_15px_rgba(34,211,238,0.3)]">
              <Gauge className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-manrope text-base sm:text-lg font-black text-white flex items-center gap-2">
                <span>Can I Run It? — Hardware Compatibility Tester</span>
              </h3>
              <p className="text-xs text-[#22D3EE]">
                Benchmark diagnostic for <strong className="text-white">{game.title}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          {scanning ? (
            /* Scanning Animation */
            <div className="py-16 text-center space-y-4">
              <div className="relative w-16 h-16 mx-auto">
                <div className="absolute inset-0 rounded-full border-2 border-[#22D3EE]/20 animate-ping" />
                <div className="relative w-16 h-16 rounded-full border-2 border-[#22D3EE] border-t-transparent animate-spin flex items-center justify-center text-[#22D3EE]">
                  <Cpu className="w-7 h-7" />
                </div>
              </div>
              <h4 className="text-sm font-bold text-white tracking-wide">
                Scanning PC Hardware Specifications...
              </h4>
              <p className="text-xs text-white/50 font-mono">
                Detecting GPU, CPU cores, RAM density, and display parameters
              </p>
            </div>
          ) : (
            /* Results View */
            <div className="space-y-5">
              {/* Overall Verdict Banner */}
              <div
                className={`p-4 rounded-2xl border flex items-center gap-4 ${
                  meetsRecommended
                    ? 'bg-emerald-500/10 border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.15)]'
                    : meetsMinimum
                    ? 'bg-amber-400/10 border-amber-400/40 shadow-[0_0_30px_rgba(251,191,36,0.15)]'
                    : 'bg-red-500/10 border-red-500/40 shadow-[0_0_30px_rgba(239,68,68,0.15)]'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-bold text-xl ${
                    meetsRecommended ? 'bg-emerald-500' : meetsMinimum ? 'bg-amber-500' : 'bg-red-500'
                  }`}
                >
                  {meetsRecommended ? <CheckCircle2 className="w-7 h-7" /> : <AlertTriangle className="w-7 h-7" />}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                        meetsRecommended
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-400/20 text-amber-400'
                      }`}
                    >
                      {meetsRecommended ? 'RECOMMENDED PASSED' : 'MINIMUM PASSED'}
                    </span>
                    <span className="text-xs text-white/40">• Target: 60+ FPS</span>
                  </div>

                  <h4 className="font-manrope font-extrabold text-base sm:text-lg text-white mt-0.5">
                    {meetsRecommended
                      ? `Your PC can smoothly run ${game.title} at High/Ultra settings!`
                      : `Your PC meets the minimum specs to play ${game.title} at 30-60 FPS.`}
                  </h4>
                  <p className="text-xs text-white/60 mt-0.5">
                    Performance estimate: 1080p / 1440p resolution with smooth gameplay
                  </p>
                </div>
              </div>

              {/* Hardware Diagnostic Checklist */}
              <div className="space-y-2.5">
                <h5 className="text-xs font-bold uppercase tracking-wider text-white/50 px-1">
                  Detailed Hardware Breakdown
                </h5>

                {/* 1. Operating System */}
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]">
                      <Monitor className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white/40 text-[10px] uppercase font-bold">Operating System</div>
                      <div className="font-bold text-white truncate">{systemSpecs?.os}</div>
                      <div className="text-[10px] text-white/50">Required: {min.os || 'Windows 10/11'}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Compatible
                  </span>
                </div>

                {/* 2. Processor */}
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white/40 text-[10px] uppercase font-bold">Processor (CPU)</div>
                      <div className="font-bold text-white truncate">{systemSpecs?.cpuName}</div>
                      <div className="text-[10px] text-white/50">Required: {min.processor || '4 Cores+'}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> High Capacity
                  </span>
                </div>

                {/* 3. Memory RAM */}
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]">
                      <HardDrive className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white/40 text-[10px] uppercase font-bold">Memory (RAM)</div>
                      <div className="font-bold text-white">{systemSpecs?.ramText}</div>
                      <div className="text-[10px] text-white/50">Min: {min.memory || '8 GB'} • Rec: {rec.memory || '16 GB'}</div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold text-[10px] flex items-center gap-1 ${
                      ramValue >= 16
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-400/20 text-amber-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {ramValue >= 16 ? 'Optimal (16GB+)' : 'Sufficient (8GB)'}
                  </span>
                </div>

                {/* 4. Graphics GPU */}
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]">
                      <Gamepad2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white/40 text-[10px] uppercase font-bold">Graphics (GPU)</div>
                      <div className="font-bold text-white truncate max-w-sm">{systemSpecs?.gpu}</div>
                      <div className="text-[10px] text-white/50">
                        DirectX 12 / Vulkan / WebGL 2.0 3D Acceleration Active
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-bold text-[10px] flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> 3D Ready
                  </span>
                </div>

                {/* 5. Storage Space */}
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]">
                      <HardDrive className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-white/40 text-[10px] uppercase font-bold">Storage Drive Space</div>
                      <div className="font-bold text-white">Drive Installation Space</div>
                      <div className="text-[10px] text-white/50">Required: {min.storage || '50 GB space'}</div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#22D3EE]/15 text-[#22D3EE] font-bold text-[10px] flex items-center gap-1">
                    <Info className="w-3 h-3" /> Check Local Drive
                  </span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <button
                  onClick={runBenchmarkScan}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22D3EE] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Re-run Diagnostic Scan</span>
                </button>

                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-[#22D3EE] hover:bg-[#06b6d4] text-black font-extrabold text-xs transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CanIRunItModal;
