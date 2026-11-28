export default async function handler(req, res) {
  const { app } = await import('../dist/freshcart/server/server.mjs');
  return app()(req, res);
}
