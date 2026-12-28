import { Writable } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { getRouter } from "./router";

export { SITE_URL, canonicalFor, jsonLdFor, pageSeo, seoFor } from "./data/seo";

/** One page as HTML text, lazy parts included. Build time only. */
export async function render(path: string): Promise<string> {
  const router = getRouter();
  router.update({ ...router.options, history: createMemoryHistory({ initialEntries: [path] }) });
  await router.load();
  return new Promise((resolve, reject) => {
    let html = "";
    const sink = new Writable({
      write(chunk, _enc, done) {
        html += chunk.toString();
        done();
      },
    });
    sink.on("finish", () => resolve(html));
    const stream = renderToPipeableStream(<RouterProvider router={router} />, {
      onAllReady: () => stream.pipe(sink),
      onShellError: reject,
      onError: reject,
    });
  });
}
