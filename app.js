/**
 * app.js — ハッシュルーター & アプリ起動
 *
 * 各画面クラスは mount()/unmount() を持つ。
 * ハッシュが変わるたびに現在の画面を unmount して新しい画面を mount する。
 */

import { HomeScreen } from './screens/HomeScreen.js';
import { UnitSelectScreen } from './screens/UnitSelectScreen.js';
import { GameScreen } from './screens/GameScreen.js';
import { ClearScreen } from './screens/ClearScreen.js';
import { ParentScreen } from './screens/ParentScreen.js';

const appEl = document.getElementById('app');
let currentScreen = null;

const ROUTES = {
  '#home': HomeScreen,
  '#units': UnitSelectScreen,
  '#game': GameScreen,
  '#clear': ClearScreen,
  '#parent': ParentScreen,
};

function navigate() {
  const hash = location.hash || '#home';
  const ScreenClass = ROUTES[hash] || ROUTES['#home'];

  // 前の画面を破棄
  if (currentScreen?.unmount) {
    currentScreen.unmount();
  }
  appEl.innerHTML = '';

  // 新しい画面をマウント
  currentScreen = new ScreenClass(appEl);
  currentScreen.mount();

  // スクロールをトップへ
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', navigate);
window.addEventListener('load', navigate);
