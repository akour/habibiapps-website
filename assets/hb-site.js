// The habibiapps.com header on every page: the shared Calm / Neon Night switch
// (remembered across habibiapps.com, Mini Games and Shard Fall), the "Our games" menu
// and the phone Menu button.
import { headerSwitch, navMenus, navToggle } from './hb-controls.js';

const sw = document.querySelector('.hb-head .hb-switch, .site-header .hb-switch');
if (sw) headerSwitch(sw);
navMenus();
navToggle();
