import { vitePlugin as remix } from "@remix-run/dev";
import { flatRoutes } from "remix-flat-routes";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
    plugins: [
        remix({
            ignoredRouteFiles: ["**/*"],
            routes: (defineRoutes) =>
                flatRoutes("routes", defineRoutes, {
                    ignoredRouteFiles: [
                        "**/*.test.{js,jsx,ts,tsx}",
                        "**/__*.*",
                    ],
                }),
        }),
        tsconfigPaths(),
    ],
});
