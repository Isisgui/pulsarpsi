import { context } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import type { MODEL } from "../../1-MODEL/index.ts";
import PROCEDURE from "../../3-PROCEDURE/index.ts";
import INSTRUMENT from "../../4-INSTRUMENT/index.ts";

import frontend from "./dev/index.js";

const web: MODEL["APPLICATION"]["web"] = {
  ...frontend,

  createBuilder(server, minify) {
    const dev = path.resolve(import.meta.dirname, "dev");

    return context({
      entryPoints: [path.join(dev, "index.css"), path.join(dev, "index.js")],
      outdir: dev,
      write: false,
      allowOverwrite: true,
      bundle: true,
      minify,
      format: "iife",
      platform: "browser",
      target: "es2022",
      define: { "process.env.SERVER": JSON.stringify(server) },
      plugins: [
        {
          name: "node-only",
          setup(builder) {
            builder.onResolve(
              { filter: /^node:|\/43-spreadsheet\.ts$/ },
              (args) => ({
                path: args.path,
                namespace: "node-only",
              }),
            );
            builder.onLoad({ filter: /.*/, namespace: "node-only" }, () => ({
              contents: "export default {};",
              loader: "js",
            }));
          },
        },
      ],
    });
  },

  async build(server) {
    const dev = path.resolve(import.meta.dirname, "dev");
    const mediaTypes: { [extension: string]: string } = {
      svg: "image/svg+xml",
      jpg: "image/jpeg",
    };
    const builder = await this.createBuilder(server, true);
    const { outputFiles = [] } = await builder.rebuild();

    await builder.dispose();

    const [style, script] = [".css", ".js"].map((extension) =>
      `${outputFiles.find((file) => file.path.endsWith(extension))?.text}`.trim(),
    );
    const page = fs
      .readFileSync(path.join(dev, "index.html"), "utf8")
      .replace(/<!--.*?-->/gs, "")
      .replace(/\s+/g, " ")
      .replace(/> </g, "><")
      .trim()
      .replace(
        /(href|src)="(assets\/[\w-]+)\.(svg|jpg)"/g,
        (_, attribute, name, extension) =>
          `${attribute}="data:${mediaTypes[extension]};base64,${fs.readFileSync(path.join(dev, `${name}.${extension}`), "base64")}"`,
      )
      .replace(
        /<link rel="stylesheet" href="index\.css" ?\/?>/,
        () => `<style>${style}</style>`,
      )
      .replace(/<script defer src="index\.js"><\/script>/, "")
      .replace("</body>", () => `<script>${script}</script></body>`);

    if (/(href|src)="(?!https:|data:|mailto:|#)/.test(page)) {
      throw new Error("index.html must only load files that the build inlines");
    }

    return page;
  },

  async run() {
    const { mode, server = "" } = PROCEDURE.conversion.argsToJson(
      process.argv.slice(2),
      ["env", "mode", "database", "server"],
    );

    if (mode != "dev" && mode != "build") {
      throw new Error(`mode must be dev, build or test, got ${mode}`);
    }

    if (!URL.canParse(`${server}`)) {
      throw new Error(
        `the web page needs -server <address of the Web App>, or -database memory with -mode dev, got "${server}"`,
      );
    }

    if (mode == "dev") {
      const port = await INSTRUMENT.backend.getFreePort(3000);
      const builder = await this.createBuilder(`${server}`, false);

      await builder.serve({
        servedir: path.resolve(import.meta.dirname, "dev"),
        host: "127.0.0.1",
        port,
      });
      console.log(`http://localhost:${port} (agenda: ${server})`);

      return true;
    }

    const output = path.resolve(import.meta.dirname, "build", "index.html");
    const page = await this.build(`${server}`);

    fs.mkdirSync(path.dirname(output), { recursive: true });
    fs.writeFileSync(output, page);
    console.log(output);

    return true;
  },
};

export default web;
