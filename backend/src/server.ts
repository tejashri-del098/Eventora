import { createApp } from './app.js';
import { env } from './config/env.js';
import { createContext } from './context.js';

const ctx = createContext();
const app = createApp(ctx);

app.listen(env.port, () => {
  console.log(`Eventora API listening on http://localhost:${env.port}`);
});
