import './styles.css';
import { App } from '@capacitor/app';
import { mount, nav } from './engine';
import { home, applySettings, onResize } from './screens';
import { startKeys } from './desk';
import { autoCheck } from './update';

mount(document.getElementById('app')!);
applySettings();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings);
// The Android back button returns to the home screen; from home it leaves the app.
App.addListener('backButton', () => { if (nav.home) App.exitApp(); else home(); }).catch(() => {});
startKeys();
matchMedia('(min-width: 960px)').addEventListener('change', onResize);
home();
// Look for a new version a moment after opening, so it never slows the start.
setTimeout(autoCheck, 1500);
