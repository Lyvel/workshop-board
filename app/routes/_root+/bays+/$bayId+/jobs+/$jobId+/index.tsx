import { requireShift } from "~/models/session.server";
import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { useFetcher, useLoaderData } from "@remix-run/react";
import { requireJob, statuses } from "~/models/workshop.server";
import type { action } from "~/routes/resource+/bays+/$bayId+/jobs+/$jobId.status";

export const loader = async ({ params, request }: LoaderFunctionArgs) => {
    await requireShift(request);
    return json({ job: requireJob(params.bayId, params.jobId), statuses });
};

export default function JobRoute() {
    const { job, statuses } = useLoaderData<typeof loader>();
    const fetcher = useFetcher<typeof action>();
    return (
        <>
            <h1>{job.title}</h1>
            <p>{job.vehicle}</p>
            <section className="panel">
                <p aria-live="polite">
                    Current status · <strong>{job.status}</strong>
                </p>
                <fetcher.Form
                    method="post"
                    action={`/resource/bays/${job.bayId}/jobs/${job.id}/status`}
                >
                    <label>
                        Job status
                        <select
                            key={job.id + job.status}
                            name="status"
                            defaultValue={job.status}
                        >
                            {statuses.map((value) => (
                                <option key={value}>{value}</option>
                            ))}
                        </select>
                    </label>
                    <button disabled={fetcher.state !== "idle"}>
                        Update status
                    </button>
                </fetcher.Form>
                {fetcher.data?.error && (
                    <p role="alert">{fetcher.data.error}</p>
                )}
            </section>
        </>
    );
}
