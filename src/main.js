import 'iconify-icon';
import './scss/main.scss';
import { initReels } from './reels/init.js';

const viewport = document.getElementById('reels-viewport');
const track = document.getElementById('reels-track');

initReels({ viewport, track });
