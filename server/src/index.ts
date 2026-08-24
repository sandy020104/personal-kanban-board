import { createApp } from './app.js';

const port = Number(process.env.KANBAN_SERVER_PORT ?? 3001);

const app = createApp();

app.listen(port, () => {
  console.log(`Kanban server listening on http://localhost:${port}`);
});
