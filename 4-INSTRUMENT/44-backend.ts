import type { MODEL } from "../1-MODEL/index.ts";
import INSTRUMENT from "./index.ts";
import http from "node:http";

const backend: MODEL["INSTRUMENT"]["backend"] = {
  async getFreePort(firstPort) {
    if (!Number.isInteger(firstPort) || firstPort < 1 || firstPort > 65535) {
      throw new Error(
        `firstPort must be a number from 1 to 65535, got "${firstPort}"`,
      );
    }

    const server = http.createServer();
    const isFree = await new Promise<boolean>((resolve) =>
      server
        .on("error", () => resolve(false))
        .listen(firstPort, () => resolve(true)),
    );

    if (!isFree) {
      return this.getFreePort(firstPort + 1);
    }

    await new Promise((resolve) => server.close(resolve));

    return firstPort;
  },
  async startBackend(port, latency = 0) {
    if ((await this.getFreePort(port)) != port) {
      throw new Error(`port ${port} is already in use`);
    }

    const script = INSTRUMENT.spreadsheet.startScript();

    INSTRUMENT.spreadsheet.setupScript(script);

    const server = http.createServer(async (request, response) => {
      const url = new URL(`${request.url}`, "http://localhost");
      const body = Buffer.concat(await request.toArray()).toString("utf8");

      await new Promise<void>((resolve) =>
        INSTRUMENT.timer.setTimer(
          INSTRUMENT.timer.getTime() + latency,
          resolve,
        ),
      );

      if (
        url.pathname != "/exec" ||
        !["GET", "POST"].includes(`${request.method}`)
      ) {
        response.writeHead(404).end();

        return;
      }

      const result =
        request.method == "GET"
          ? INSTRUMENT.spreadsheet.getScript(
              script,
              Object.fromEntries(url.searchParams),
            )
          : INSTRUMENT.spreadsheet.postScript(script, body);

      response
        .writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
          Connection: "close",
        })
        .end(JSON.stringify(result));
    });

    await new Promise<void>((resolve) =>
      server.listen(port, "127.0.0.1", resolve),
    );

    const runningBackend: MODEL["Data"]["Backend"] = {
      script,
      close: () => {
        server.close();
        server.closeAllConnections();
      },
    };

    return runningBackend;
  },
  async requestBackend(method, query, body, timeout = 20000) {
    if (!["GET", "POST"].includes(method)) {
      throw new Error(`method must be GET or POST, got "${method}"`);
    }

    if (!query || typeof query != "object") {
      throw new Error("query must map names to values");
    }

    const unavailable =
      "A agenda online está indisponível no momento. Fale comigo pelo WhatsApp, por favor.";
    const unreachable =
      "Não foi possível falar com a agenda agora. Verifique sua internet e tente novamente.";
    const { server } = INSTRUMENT.memory.getContext();

    if (server == "") {
      throw new Error(unavailable, {
        cause: {
          code: "NOT_CONFIGURED",
          detail: "falta o endereço do App da Web",
          content: "",
        },
      });
    }

    const localHosts = ["localhost", "127.0.0.1", "[::1]"];
    const url = new URL(URL.canParse(server) ? server : "about:blank");
    const isGoogle =
      url.protocol == "https:" &&
      url.hostname == "script.google.com" &&
      url.pathname.endsWith("/exec");
    const isLocalPage =
      typeof location == "undefined" || localHosts.includes(location.hostname);

    if (!isGoogle && !(isLocalPage && localHosts.includes(url.hostname))) {
      throw new Error(unavailable, {
        cause: {
          code: "BAD_URL",
          detail:
            "o endereço precisa ser https://script.google.com/macros/s/…/exec",
          content: "",
        },
      });
    }

    Object.entries(query).map(([name, value]) =>
      url.searchParams.set(name, value),
    );

    const controller = new AbortController();
    const timer = INSTRUMENT.timer.setTimer(
      INSTRUMENT.timer.getTime() + timeout,
      () => controller.abort(),
    );
    const { ok, status, content } = await fetch(url, {
      method,
      ...(method == "POST" && {
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(body),
      }),
      signal: controller.signal,
      credentials: "omit",
      redirect: "follow",
      cache: "no-store",
    })
      .then(async (response) => ({
        ok: response.ok,
        status: response.status,
        content: await response.text(),
      }))
      .catch((error) => {
        throw new Error(unreachable, {
          cause: {
            code: "NETWORK",
            detail: error.name == "AbortError" ? "tempo esgotado" : `${error}`,
            content: "",
          },
        });
      })
      .finally(() => INSTRUMENT.timer.clearTimer(timer));

    if (!ok) {
      throw new Error(unreachable, {
        cause: { code: `HTTP_${status}`, detail: `HTTP ${status}`, content },
      });
    }

    let result: any = "";

    try {
      result = JSON.parse(content);
    } catch (ignoredParseError) {}

    if (!result || typeof result != "object") {
      throw new Error(unavailable, {
        cause: {
          code: "NOT_JSON",
          detail:
            "o Apps Script não respondeu com JSON: abra o endereço com ?action=health",
          content,
        },
      });
    }

    if (!result.ok) {
      throw new Error(result.error || "Algo deu errado. Tente novamente.", {
        cause: {
          code: result.code || "ERROR",
          detail: result.code || "",
          content,
        },
      });
    }

    return result;
  },
};

export default backend;
