import { JobList } from "~/components/Board";
import { requireShift } from "~/models/session.server";
import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, useLoaderData } from "@remix-run/react";
import { listJobs, requireBay, statuses } from "~/models/workshop.server";

export const loader = async ({ params, request }: LoaderFunctionArgs) => {
    await requireShift(request);
    const bay = requireBay(params.bayId);
    const status = new URL(request.url).searchParams.get("status") ?? "";
    const jobs = listJobs(bay.id).filter(
        (job) => !status || job.status === status
    );
    return json({ bay, jobs, statuses, status });
};

export default function BayQueueRoute() {
    const { bay, jobs, statuses, status } = useLoaderData<typeof loader>();
    return (
        <>
            <h1>{bay.name} queue</h1>
            <Link className="button" to="jobs/new">
                Add job
            </Link>
            <Form method="get" className="filters">
                <label>
                    Status{" "}
                    <select key={status} name="status" defaultValue={status}>
                        <option value="">All jobs</option>
                        {statuses.map((value) => (
                            <option key={value}>{value}</option>
                        ))}
                    </select>
                </label>
                <button>Filter</button>
            </Form>
            <JobList jobs={jobs} />
        </>
    );
}
