import {useEffect, useState} from 'react';
import {MenuDrawer as MenuDrawerPanel} from './MenuDrawerPanel';

/**
 * Mobile menu drawer. The desktop mega menu already puts every menu link in
 * the server HTML, so the mobile drawer is built in the browser after load to
 * avoid sending the same links twice (JS Rendering Audit feedback).
 */
export function MenuDrawer(props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <MenuDrawerPanel {...props} />;
}
