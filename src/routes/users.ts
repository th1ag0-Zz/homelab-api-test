import { FastifyInstance } from "fastify";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "../db/index.js";
import { users } from "../db/schema.js";

const createUserSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  age: z.number().int().min(0, "Idade deve ser um número positivo"),
});

const updateUserSchema = createUserSchema;

const idSchema = z.coerce.number().int().positive();

export async function userRoutes(app: FastifyInstance) {
  // GET /users
  app.get("/users", async () => {
    return db.select().from(users);
  });

  // GET /users/:id
  app.get("/users/:id", async (request, reply) => {
    const params = z
      .object({
        id: idSchema,
      })
      .safeParse(request.params);

    if (!params.success) {
      return reply.status(400).send({
        error: "ID inválido",
      });
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, params.data.id));

    if (!user) {
      return reply.status(404).send({
        error: "Usuário não encontrado",
      });
    }

    return user;
  });

  // POST /users
  app.post("/users", async (request, reply) => {
    const body = createUserSchema.safeParse(request.body);

    if (!body.success) {
      return reply.status(400).send({
        error: "Dados inválidos",
        details: body.error.flatten(),
      });
    }

    const [user] = await db
      .insert(users)
      .values({
        name: body.data.name,
        age: body.data.age,
      })
      .returning();

    return reply.status(201).send(user);
  });

  // PUT /users/:id
  app.put("/users/:id", async (request, reply) => {
    const params = z
      .object({
        id: idSchema,
      })
      .safeParse(request.params);

    if (!params.success) {
      return reply.status(400).send({
        error: "ID inválido",
      });
    }

    const body = updateUserSchema.safeParse(request.body);

    if (!body.success) {
      return reply.status(400).send({
        error: "Dados inválidos",
        details: body.error.flatten(),
      });
    }

    const [user] = await db
      .update(users)
      .set({
        name: body.data.name,
        age: body.data.age,
      })
      .where(eq(users.id, params.data.id))
      .returning();

    if (!user) {
      return reply.status(404).send({
        error: "Usuário não encontrado",
      });
    }

    return user;
  });

  // DELETE /users/:id
  app.delete("/users/:id", async (request, reply) => {
    const params = z
      .object({
        id: idSchema,
      })
      .safeParse(request.params);

    if (!params.success) {
      return reply.status(400).send({
        error: "ID inválido",
      });
    }

    const [user] = await db
      .delete(users)
      .where(eq(users.id, params.data.id))
      .returning();

    if (!user) {
      return reply.status(404).send({
        error: "Usuário não encontrado",
      });
    }

    return reply.status(204).send();
  });
}
