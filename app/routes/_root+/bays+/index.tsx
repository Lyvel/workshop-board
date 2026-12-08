import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { JobList } from "~/components/Board";
import { listJobs, listBays, statuses } from "~/models/workshop.server";
import { requireShift } from "~/models/session.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
    await requireShift(request);
    const bays = listBays();
    const jobs = bays.flatMap((bay) => listJobs(bay.id));
    const filter = new URL(request.url).searchParams.get("status");
    return json({ bays, jobs, statuses, filter });
};

export default function Overview() {
    const { bays, jobs, statuses, filter } = useLoaderData<typeof loader>();
    const visible = jobs.filter((job) => !filter || job.status === filter);
    return (
        <>
            <h1>Workshop overview</h1>
            <p className="intro">Jobs across all workshop bays.</p>
            <div className="stats">
                {statuses.map((status) => (
                    <Link
                        key={status}
                        data-status={status}
                        to={`?status=${encodeURIComponent(status)}#queue`}
                    >
                        <span>{status}</span>
                        <strong>
                            {jobs.filter((job) => job.status === status).length}
                        </strong>
                    </Link>
                ))}
            </div>
            <h2>Workshop bays</h2>
            <div className="bay-grid">
                {bays.map((bay) => {
                    const count = jobs.filter(
                        (job) =>
                            job.bayId === bay.id && job.status !== "Complete"
                    ).length;
                    return (
                        <article key={bay.id}>
                            <h3>
                                <Link to={`/bays/${bay.id}`}>
                                    {bay.name} <span aria-hidden="true">↗</span>
                                </Link>
                            </h3>
                            <p>
                                {count} open {count === 1 ? "job" : "jobs"}
                            </p>
                            <Link
                                className="button"
                                to={`/bays/${bay.id}/jobs/new`}
                            >
                                ＋ Add job
                                <span className="sr"> in {bay.name}</span>
                            </Link>
                        </article>
                    );
                })}
            </div>
            <section id="queue">
                <h2>
                    {filter ? filter + " jobs" : "All jobs"}{" "}
                    {filter && (
                        <Link className="reset" to="/bays#queue">
                            Show all
                        </Link>
                    )}
                </h2>
                <JobList jobs={visible} bays={bays} />
            </section>
        </>
    );
}
