import { requireShift } from "~/models/session.server";
import { json, redirect, type ActionFunctionArgs } from "@remix-run/node";
import { Form, useActionData, useNavigation } from "@remix-run/react";
import { createJob, requireBay } from "~/models/workshop.server";

export const action = async ({ request, params }: ActionFunctionArgs) => {
    await requireShift(request);
    const bay = requireBay(params.bayId);
    const form = await request.formData();
    const title = form.get("title");
    const vehicle = form.get("vehicle");
    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 100 ||
        typeof vehicle !== "string" ||
        !vehicle.trim() ||
        vehicle.trim().length > 80
    ) {
        return json(
            {
                error: "Enter a job title (up to 100 characters) and a vehicle (up to 80).",
            },
            { status: 422 }
        );
    }
    const id = createJob(bay.id, title.trim(), vehicle.trim());
    return redirect(`/bays/${bay.id}/jobs/${id}`);
};

export default function NewJobRoute() {
    const result = useActionData<typeof action>();
    const navigation = useNavigation();
    return (
        <>
            <h1>Add workshop job</h1>
            <Form method="post" className="panel">
                <label>
                    Job title
                    <input
                        placeholder="e.g. Check brake pedal travel"
                        name="title"
                        maxLength={100}
                        required
                    />
                </label>
                <label>
                    Vehicle
                    <input
                        placeholder="Registration or vehicle description"
                        name="vehicle"
                        maxLength={80}
                        required
                    />
                </label>
                {result && <p role="alert">{result.error}</p>}
                <button disabled={navigation.state !== "idle"}>
                    Create job
                </button>
            </Form>
        </>
    );
}
