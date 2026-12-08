import { createCookieSessionStorage, redirect } from "@remix-run/node";
import { randomBytes } from "node:crypto";

export const demoMode = !process.env.WORKSHOP_PASSCODE;
const sessions = createCookieSessionStorage<{ signedIn: boolean }>({
    cookie: {
        name: "workshop_shift",
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 12 * 60 * 60,
        secrets: [
            process.env.SESSION_SECRET || randomBytes(32).toString("hex"),
        ],
        secure: process.env.WORKSHOP_HTTPS === "true",
    },
});

export async function isSignedIn(request: Request) {
    const session = await sessions.getSession(request.headers.get("Cookie"));
    return session.get("signedIn") === true;
}

export async function requireShift(request: Request) {
    if (!(await isSignedIn(request))) throw redirect("/");
}

export async function startShift() {
    const session = await sessions.getSession();
    session.set("signedIn", true);
    return redirect("/bays", {
        headers: { "Set-Cookie": await sessions.commitSession(session) },
    });
}

export async function endShift(request: Request) {
    const session = await sessions.getSession(request.headers.get("Cookie"));
    return redirect("/", {
        headers: { "Set-Cookie": await sessions.destroySession(session) },
    });
}
