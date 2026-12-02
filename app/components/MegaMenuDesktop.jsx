import MegaMenuPanel from './MegaMenuPanel';

/** Pin mega menu open for DevTools — set false before production */
export const MEGA_MENU_DEBUG_PIN_OPEN = false;
/** Top nav index when pinned (0 = first item, e.g. Kitchen Appliances) */
export const MEGA_MENU_DEBUG_PIN_INDEX = 0;

/**
 * Desktop mega menu panel for one top-level item.
 *
 * Rendered on the server for every item (JS Rendering Audit) so all menu
 * links are in the first HTML; `open` only shows or hides it, the same way
 * hovering did before. Hidden panels use display:none, so their lazy images
 * are not downloaded until the panel is opened.
 */
function MegaMenuDesktop({open = true, ...props}) {
  return (
    <div className={open ? '' : 'hidden'} aria-hidden={open ? undefined : true}>
      <MegaMenuPanel {...props} />
    </div>
  );
}

export default MegaMenuDesktop;
