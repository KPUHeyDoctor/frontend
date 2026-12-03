import { useDeviceMode } from '../../hooks/useDeviceMode';

/**
 * Declarative adaptive view switcher rendering distinct Mobile App vs Desktop Web UI
 * while sharing domain models, services, and hooks.
 */
function ResponsiveView({ mobile, desktop }) {
  const { isMobile } = useDeviceMode();
  return isMobile ? mobile : desktop;
}

export default ResponsiveView;
