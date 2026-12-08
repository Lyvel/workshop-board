import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
    useRouteError,
} from "@remix-run/react";
import type { ReactNode } from "react";
import "./workshop.css";

export function Layout({ children }: { children: ReactNode }) {
    return (
        <html lang="en-GB">
            <head>
                <meta charSet="utf-8" />
                <meta
                    name="viewport"
                    content="width=device-width, initial-scale=1"
                />
                <title>Workshop Board</title>
                <Meta />
                <Links />
            </head>
            <body>
                {children}
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

export function ErrorBoundary() {
    const error = useRouteError();
    return (
        <main>
            <h1>
                {isRouteErrorResponse(error)
                    ? error.status
                    : "Something went wrong"}
            </h1>
            <p>
                {isRouteErrorResponse(error) && typeof error.data === "string"
                    ? error.data
                    : "Unable to open this page."}
            </p>
            <a href="/bays">Return to workshop</a>
        </main>
    );
}

export default function App() {
    return <Outlet />;
}
