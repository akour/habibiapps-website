// The habibiapps.com header on every page: the shared Calm / Neon Night switch
// (remembered across habibiapps.com, Mini Games and Shard Fall) and the "Our games" menu.
import { headerSwitch, navMenus } from './hb-controls.js';

const sw = document.querySelector('.site-header .hb-switch');
if (sw) headerSwitch(sw);
navMenus();
