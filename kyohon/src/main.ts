import './styles.css';
import { App } from '@capacitor/app';
import { mount, nav } from './engine';
import { home, goBack, applySettings, onResize } from './screens';
import { startKeys } from './desk';
import { autoCheck } from './update';
import { startVoices } from './voices';
import { startSync } from './sync';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { openText } from './shelf';
import { installLookup } from './lookup';
import { quizHooks } from './cards';
import { fixQuiz } from './extras';
import './look/index'; // the drawn lesson screens

quizHooks.x = fixQuiz; // corrections from a partner or tutor join the warm-up reviews

/** Text sent to Shirube with Android's Share button opens in the reader. */
const ShareIn = registerPlugin<{ take(): Promise<{ text: string }> }>('ShareIn');
const takeShared = () => { if (Capacitor.getPlatform() === 'android') ShareIn.take().then(({ text }) => { if (text) openText(text); }).catch(() => {}); };

mount(document.getElementById('app')!);
installLookup();
applySettings();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applySettings);
// The Android back button returns to the home screen; from home it leaves the app.
App.addListener('backButton', () => { if (!goBack()) App.exitApp(); }).catch(() => {});
startKeys();
matchMedia('(min-width: 960px)').addEventListener('change', onResize);
home();
takeShared();
App.addListener('resume', takeShared).catch(() => {});
// Look for a new version a moment after opening, so it never slows the start.
setTimeout(autoCheck, 1500);
setTimeout(startVoices, 800);
startSync(home);
