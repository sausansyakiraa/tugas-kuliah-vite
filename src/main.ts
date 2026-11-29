import './style.css';
import { env } from './env';

const app = document.querySelector<HTMLDivElement>('#app');

if (app) {
  const header = document.createElement('header');
  const title = document.createElement('h1');
  title.textContent = env.appName;

  const meta = document.createElement('p');
  meta.textContent = `Versi ${env.appVersion} — oleh ${env.appAuthor}`;

  header.append(title, meta);
  app.replaceChildren(header);
}
