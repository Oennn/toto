import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";

import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { account, operations, readWorkspace } from "./operations.js";
import { GraphQLError } from "graphql";
import neo4j from "neo4j-driver";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ------------------------------------------------------------------
// Configuration
// ------------------------------------------------------------------

const {
  NEO4J_URI = "bolt://neo4j:7687",
  NEO4J_USER = "neo4j",
  NEO4J_PASSWORD,
  NEO4J_DATABASE = "neo4j",
  JWT_SECRET,
} = process.env;

if (!NEO4J_PASSWORD) {
  throw new Error("La variable NEO4J_PASSWORD est obligatoire.");
}

if (!JWT_SECRET || Buffer.byteLength(JWT_SECRET, "utf8") < 32) {
  throw new Error("JWT_SECRET doit contenir au moins 32 octets.");
}

// Le chemin est relatif à ce fichier, pas au dossier de lancement.
const typeDefs = await readFile(
  new URL("./schema.graphql", import.meta.url),
  "utf8",
);

const driver = neo4j.driver(
  NEO4J_URI,
  neo4j.auth.basic(NEO4J_USER, NEO4J_PASSWORD),
);

// ------------------------------------------------------------------
// Utilitaires
// ------------------------------------------------------------------

function badInput(message) {
  return new GraphQLError(message, {
    extensions: { code: "BAD_USER_INPUT" },
  });
}

function invalidCredentials() {
  return new GraphQLError("Identifiants incorrects.", {
    extensions: { code: "UNAUTHENTICATED" },
  });
}

function normalizeUsername(username) {
  const normalized = username.trim();

  if (normalized.length < 3 || normalized.length > 80) {
    throw badInput(
      "Le nom d'utilisateur doit contenir entre 3 et 80 caractères.",
    );
  }

  return normalized;
}

function validateNewPassword(password) {
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    throw badInput(
      "Le mot de passe doit contenir au moins 12 caractères " +
        "et ne pas dépasser 72 octets UTF-8.",
    );
  }
}

function issueToken(user) {
  return jwt.sign({ version: Number(user.version ?? 0) }, JWT_SECRET, {
    algorithm: "HS256",
    subject: user.id,
    expiresIn: "2h",
  });
}

async function withSession(callback) {
  const session = driver.session({
    database: NEO4J_DATABASE,
  });

  try {
    return await callback(session);
  } finally {
    await session.close();
  }
}

const dummyPasswordHash = await bcrypt.hash(randomUUID(), 12);

// ------------------------------------------------------------------
// Résolveurs d'authentification
//
// passwordHash et roles restent stockés dans Neo4j,
// sans être exposés dans le schéma GraphQL.
// ------------------------------------------------------------------

// Jeton signé et numéro de session sauvegardé sur le compte.
function identity(context) {
  try {
    const header = context.authorization || "";
    if (!header.startsWith("Bearer ")) throw new Error();
    const claims = jwt.verify(header.slice(7), JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!claims.sub || !Number.isSafeInteger(claims.version)) throw new Error();
    return { uid: claims.sub, version: claims.version };
  } catch {
    throw expired();
  }
}

function expired() {
  return new GraphQLError("Session expirée. Reconnecte-toi.", {
    extensions: { code: "SESSION" },
  });
}

async function workspace(tx, owner) {
  const result = await tx.run(readWorkspace, owner);
  if (!result.records.length) throw expired();
  return result.records[0].toObject();
}

function checkText(text, max) {
  const value = text.trim();
  if (!value || value.length > max)
    throw badInput(`Saisis entre 1 et ${max} caractères.`);
  return value;
}

function mutate(name) {
  return async (_, args, context) => {
    const owner = identity(context);
    const params = { ...owner };
    for (const key of ["id", "listId", "done", "dark"]) {
      if (key in args) params[key] = args[key];
    }
    if ("title" in args) params.title = checkText(args.title, 80);
    if ("content" in args) params.content = checkText(args.content, 300);

    return withSession((s) =>
      s.executeWrite(async (tx) => {
        // Sérialise les écritures d'un même utilisateur avant de vérifier sa session.
        const lock = await tx.run(
          `MATCH (u:User {id:$uid})
        SET u.revision = coalesce(u.revision,0) + 1
        RETURN u.passwordHash AS hash, coalesce(u.version,0) AS version`,
          owner,
        );
        const row = lock.records[0];
        if (!row || Number(row.get("version")) !== owner.version)
          throw expired();
        if (["deleteAccount", "changePassword", "clearLists"].includes(name)) {
          if (
            !args.password ||
            Buffer.byteLength(args.password, "utf8") > 72 ||
            !(await bcrypt.compare(args.password, row.get("hash")))
          ) {
            throw badInput("Mot de passe actuel incorrect.");
          }
        }
        if (name === "changePassword") {
          validateNewPassword(args.newPassword);
          if (args.newPassword === args.password)
            throw badInput("Choisis un mot de passe différent.");
          params.hash = await bcrypt.hash(args.newPassword, 12);
        }

        const result = await tx.run(
          account + operations[name] + "\nRETURN true AS ok",
          params,
        );
        if (!result.records.length)
          throw badInput("Élément introuvable. Actualise les données.");
        if (name === "deleteAccount") return true;
        if (name === "changePassword")
          return issueToken({ id: owner.uid, version: owner.version + 1 });
        return workspace(tx, owner);
      }),
    );
  };
}

const resolvers = {
  Query: {
    workspace: (_, args, context) =>
      withSession((s) =>
        s.executeRead((tx) => workspace(tx, identity(context))),
      ),
  },
  Mutation: {
    ...Object.fromEntries(
      Object.keys(operations).map((name) => [name, mutate(name)]),
    ),
    signUp: async (_parent, { username, password }) => {
      const normalizedUsername = normalizeUsername(username);
      validateNewPassword(password);

      const id = randomUUID();
      const passwordHash = await bcrypt.hash(password, 12);

      let user;

      try {
        user = await withSession((session) =>
          session.executeWrite(async (tx) => {
            const result = await tx.run(
              `
              CREATE (u:User {
                id: $id,
                username: $username,
                passwordHash: $passwordHash,
                roles: $roles
              })
              RETURN u {
                .id,
                .username,
                .roles
              } AS user
              `,
              {
                id,
                username: normalizedUsername,
                passwordHash,
                roles: ["user"],
              },
            );

            return result.records[0].get("user");
          }),
        );
      } catch (error) {
        if (
          error.code === "Neo.ClientError.Schema.ConstraintValidationFailed"
        ) {
          throw badInput("Ce nom d'utilisateur est déjà utilisé.");
        }

        throw error;
      }

      return issueToken(user);
    },

    signIn: async (_parent, { username, password }) => {
      const normalizedUsername = username.trim();

      if (!normalizedUsername || Buffer.byteLength(password, "utf8") > 72) {
        throw invalidCredentials();
      }

      const user = await withSession((session) =>
        session.executeRead(async (tx) => {
          const result = await tx.run(
            `
            MATCH (u:User {username: $username})
            RETURN u {
              .id,
              .version,
              .passwordHash,
              .roles
            } AS user
            `,
            { username: normalizedUsername },
          );

          return result.records[0]?.get("user") ?? null;
        }),
      );

      const passwordMatches = await bcrypt.compare(
        password,
        user?.passwordHash ?? dummyPasswordHash,
      );

      if (!user?.passwordHash || !passwordMatches) {
        throw invalidCredentials();
      }

      return issueToken(user);
    },
  },
};

// ------------------------------------------------------------------
// Connexion et contraintes
// ------------------------------------------------------------------

await driver.verifyConnectivity();

await withSession(async (session) => {
  await session.run(`
    CREATE CONSTRAINT user_username_unique IF NOT EXISTS
    FOR (u:User)
    REQUIRE u.username IS UNIQUE
  `);

  await session.run(`
    CREATE CONSTRAINT user_id_unique IF NOT EXISTS
    FOR (u:User)
    REQUIRE u.id IS UNIQUE
  `);
});

// ------------------------------------------------------------------
// Serveur GraphQL
// ------------------------------------------------------------------

const server = new ApolloServer({
  typeDefs,
  resolvers,
  includeStacktraceInErrorResponses: false,
  formatError(error) {
    if (error.extensions?.code === "INTERNAL_SERVER_ERROR") {
      return { message: "Erreur interne. Réessaie dans un instant." };
    }
    return error;
  },
});

await startStandaloneServer(server, {
  listen: { host: "0.0.0.0", port: 4000 },
  context: async ({ req }) => ({ authorization: req.headers.authorization }),
});

console.log("API GraphQL disponible sur http://localhost:4000");

// ------------------------------------------------------------------
// Arrêt
// ------------------------------------------------------------------

let stopping = false;

async function shutdown() {
  if (stopping) return;
  stopping = true;

  try {
    await server.stop();
  } finally {
    await driver.close();
  }
}

process.once("SIGINT", () => {
  shutdown().catch(console.error);
});

process.once("SIGTERM", () => {
  shutdown().catch(console.error);
});
