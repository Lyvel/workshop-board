import { Link } from "@remix-run/react";
import type { listJobs } from "~/models/workshop.server";

export function Brand() {
    return (
        <span className="brand">
            <i aria-hidden="true">///</i> Workshop<span>Board</span>
        </span>
    );
}

export function JobList({
    jobs,
    bays,
}: {
    jobs: ReturnType<typeof listJobs>;
    bays?: { id: string; name: string }[];
}) {
    if (!jobs.length) return <p className="empty">No jobs match this view.</p>;
    return (
        <ul className="job-list">
            {jobs.map((job) => (
                <li key={job.id}>
                    <Link to={`/bays/${job.bayId}/jobs/${job.id}`}>
                        <span className="job-info">
                            <b>{job.title}</b>
                            <small>
                                {job.vehicle}
                                {bays &&
                                    " · " +
                                        bays.find((bay) => bay.id === job.bayId)
                                            ?.name}
                            </small>
                        </span>
                        <span className="status" data-status={job.status}>
                            {job.status}
                        </span>
                        <span className="arrow" aria-hidden="true">
                            ›
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
}
