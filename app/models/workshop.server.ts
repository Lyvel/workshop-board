import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";

mkdirSync("data", { recursive: true });
const db = new DatabaseSync(process.env.WORKSHOP_DB ?? "data/workshop.sqlite");
db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    BEGIN IMMEDIATE;
    CREATE TABLE IF NOT EXISTS bays (id TEXT PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY, bayId TEXT NOT NULL REFERENCES bays(id),
        title TEXT NOT NULL, vehicle TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Queued' CHECK(status IN ('Queued','In progress','Complete'))
    );
    INSERT OR IGNORE INTO bays VALUES ('diagnostics','Diagnostics'), ('service','Service & repair');
    INSERT OR IGNORE INTO jobs VALUES
        ('cold-start','diagnostics','Trace cold-start fault','Blue touring car','In progress'),
        ('charging','diagnostics','Investigate charging light','Silver hatchback','Queued'),
        ('inspection','service','Carry out annual inspection','White panel van','Queued');
    COMMIT;
`);

export const statuses = ["Queued", "In progress", "Complete"] as const;
export type Status = (typeof statuses)[number];
type Job = {
    id: string;
    bayId: string;
    title: string;
    vehicle: string;
    status: Status;
};
type Bay = { id: string; name: string };

export function listBays() {
    return db.prepare("SELECT * FROM bays ORDER BY name").all() as Bay[];
}

export function requireBay(id: string | undefined) {
    const bay = db.prepare("SELECT * FROM bays WHERE id = ?").get(id ?? "") as
        | Bay
        | undefined;
    if (!bay) throw new Response("Bay not found", { status: 404 });
    return bay;
}

export function listJobs(bayId: string) {
    return db
        .prepare("SELECT * FROM jobs WHERE bayId = ? ORDER BY rowid DESC")
        .all(bayId) as Job[];
}

export function requireJob(bayId: string | undefined, id: string | undefined) {
    const job = db
        .prepare("SELECT * FROM jobs WHERE bayId = ? AND id = ?")
        .get(bayId ?? "", id ?? "") as Job | undefined;
    if (!job) throw new Response("Job not found in this bay", { status: 404 });
    return job;
}

export function createJob(bayId: string, title: string, vehicle: string) {
    const id = randomUUID();
    db.prepare(
        "INSERT INTO jobs (id, bayId, title, vehicle) VALUES (?, ?, ?, ?)"
    ).run(id, bayId, title, vehicle);
    return id;
}

export function setStatus(bayId: string, id: string, status: Status) {
    db.prepare("UPDATE jobs SET status = ? WHERE bayId = ? AND id = ?").run(
        status,
        bayId,
        id
    );
}
