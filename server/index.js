import { createServer, preview } from "vite";

const options = {
  host: "127.0.0.1",
  port: Number(process.env.PORT || 5173),
  strictPort: true,
};
if (process.argv.includes("--dev")) {
  const server = await createServer({ server: options });
  await server.listen();
} else {
  await preview({ preview: options });
}
console.log("http://127.0.0.1:" + options.port);
