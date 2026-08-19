import Fastify from "fastify";
import { userRoutes } from "./routes/users.js";

export function buildApp() {
  const app = Fastify({
    logger: true,
  });

  app.get("/health", async () => {
    return {
      status: "ok",
    };
  });

  app.register(userRoutes);

  return app;
}
