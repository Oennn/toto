import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
const secret = () => randomBytes(32).toString("hex");
try {
    writeFileSync(new URL(".env", import.meta.url),
        `NEO4J_PASSWORD=${secret()}\nJWT_SECRET=${secret()}\n`,
        { flag: "wx", mode: 0o600 });
    console.log("Configuration locale créée.");
} catch (error) {
    if (error.code !== "EEXIST") throw error;
    console.log("Configuration existante conservée.");
}
