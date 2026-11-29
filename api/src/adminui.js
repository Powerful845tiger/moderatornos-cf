// Admin UI assembler. The page shell is in ui_page.js; the client script is joined from the ui_*.js parts in order.
// The ui_*.js files hold browser code inside template strings, so they cannot contain backticks, ${ or single backslashes.
import PAGE from './ui_page.js';
import ui_core from './ui_core.js';
import ui_core2 from './ui_core2.js';
import ui_auth from './ui_auth.js';
import ui_views from './ui_views.js';
import ui_views2 from './ui_views2.js';
import ui_views3 from './ui_views3.js';
import ui_views4 from './ui_views4.js';
import ui_views5 from './ui_views5.js';
import ui_solutions from './ui_solutions.js';
import ui_solutions2 from './ui_solutions2.js';
import ui_solutions3 from './ui_solutions3.js';
import ui_solutions4 from './ui_solutions4.js';
export { PAGE };
export const APP_JS =
  ui_core +
  ui_core2 +
  ui_auth +
  ui_views +
  ui_views2 +
  ui_views3 +
  ui_views4 +
  ui_views5 +
  ui_solutions +
  ui_solutions2 +
  ui_solutions3 +
  ui_solutions4;
