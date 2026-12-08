import assert from "node:assert/strict";
import { test } from "node:test";
import { createRequestHandler } from "@remix-run/node";

test("a job stays within its bay throughout creation, filtering and status updates", async () => {
    process.env.WORKSHOP_DB = ":memory:";
    const build = await import("../build/server/index.js");
    const handle = createRequestHandler(build, "production");
    let cookie = "";
    const get = (path) =>
        handle(
            new Request(new URL(path, "http://workshop.test"), {
                headers: { cookie },
            })
        );
    const post = (path, fields) =>
        handle(
            new Request(new URL(path, "http://workshop.test"), {
                method: "POST",
                headers: { cookie },
                body: new URLSearchParams(fields),
            })
        );
    const queue = "/bays/diagnostics";
    assert.match(await (await get("/")).text(), /Workshop sign in/);
    assert.equal((await get(queue)).headers.get("location"), "/");
    assert.equal(
        (await post(queue + "/jobs/new", {})).headers.get("location"),
        "/"
    );
    assert.equal(
        (
            await post("/resource/bays/diagnostics/jobs/cold-start/status", {
                status: "Complete",
            })
        ).headers.get("location"),
        "/"
    );
    assert.equal((await post("/?index", { passcode: "bad" })).status, 401);
    const login = await post("/?index", {
        passcode: process.env.WORKSHOP_PASSCODE || "2468",
    });
    assert.equal(login.headers.get("location"), "/bays");
    cookie = login.headers.get("set-cookie").split(";")[0];
    assert.equal((await get("/")).headers.get("location"), "/bays");
    assert.match(
        await (await get("/bays")).text(),
        /href="\/bays\/diagnostics"/
    );
    assert.match(
        await (await get(queue)).text(),
        /href="\/bays\/diagnostics\/jobs\/new"/
    );
    assert.match(
        await (await get(queue + "/jobs/new")).text(),
        /Add workshop job/
    );
    assert.equal(
        (await post(queue + "/jobs/new", { title: " ", vehicle: "Van" }))
            .status,
        422
    );
    const created = await post(queue + "/jobs/new", {
        title: "Inspect tailgate",
        vehicle: "Green van",
    });
    assert.equal(created.status, 302);
    const detail = created.headers.get("location");
    assert.match(detail, /^\/bays\/diagnostics\/jobs\/[a-f0-9-]+$/);
    assert.match(await (await get(detail)).text(), /Inspect tailgate/);
    const endpoint = "/resource" + detail + "/status";
    assert.equal((await post(endpoint, { status: "Unknown" })).status, 422);
    assert.equal(
        (
            await post(endpoint.replace("diagnostics", "service"), {
                status: "Complete",
            })
        ).status,
        404
    );
    assert.equal(
        (await get(detail.replace("diagnostics", "service"))).status,
        404
    );
    assert.equal((await post(endpoint, { status: "Complete" })).status, 200);
    assert.match(
        await (await get(detail)).text(),
        /<strong>Complete<\/strong>/
    );
    assert.match(
        await (await get(queue + "?status=Complete")).text(),
        /Inspect tailgate/
    );
    assert.doesNotMatch(
        await (await get(queue + "?status=Queued")).text(),
        /Inspect tailgate/
    );
    const logout = await post("/sign-out", {});
    cookie = logout.headers.get("set-cookie").split(";")[0];
    assert.equal((await get("/bays")).headers.get("location"), "/");
});
