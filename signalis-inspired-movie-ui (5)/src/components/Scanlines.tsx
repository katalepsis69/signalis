import { useDeviceCapability } from '../hooks/useDeviceCapability';

export default function Scanlines() {
  const { tier } = useDeviceCapability();

  // Only show scanlines + noise on high-tier devices
  if (tier !== 'high') return null;

  return (
    <>
      <div className="scanlines" />
      <div className="crt-vignette" />
      <div className="noise-overlay" />
    </>
  );
}
