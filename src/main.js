import { mount } from 'svelte';
import App from './App.svelte';
import '@lichess-org/chessground/assets/chessground.base.css';
import '@lichess-org/chessground/assets/chessground.brown.css';
import '@lichess-org/chessground/assets/chessground.cburnett.css';
import './style.css';
mount(App, { target: document.getElementById('app') });
