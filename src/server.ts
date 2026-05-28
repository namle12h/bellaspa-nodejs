import './config/load-env.ts';
import { env } from './config/env.ts';
import { createApp } from './app.ts';

const app = createApp();

app.listen(env.port, () => {
  console.log(`Springweb Node API listening on port ${env.port}`);
});
