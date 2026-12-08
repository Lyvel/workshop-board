import { requireShift } from "~/models/session.server";
import { json, type ActionFunctionArgs } from "@remix-run/node";
import { requireJob, setStatus, statuses } from "~/models/workshop.server";

export const action = async ({ request, params }: ActionFunctionArgs) => {
    await requireShift(request);
    if (request.method !== "POST")
        throw new Response("Use POST", {
            status: 405,
            headers: { Allow: "POST" },
        });
    const job = requireJob(params.bayId, params.jobId);
    const value = (await request.formData()).get("status");
    const status = statuses.find((option) => option === value);
    if (!status)
        return json({ error: "Choose a valid job status." }, { status: 422 });
    setStatus(job.bayId, job.id, status);
    return json({ error: null });
};
