import {MenuDrawer as MenuDrawerPanel} from './MenuDrawerPanel';

/**
 * Mobile menu drawer. Rendered on the server (JS Rendering Audit) so every
 * menu link, including the second and third levels, is in the first HTML.
 * The drawer itself still slides in only when opened.
 */
export function MenuDrawer(props) {
  return <MenuDrawerPanel {...props} />;
}
