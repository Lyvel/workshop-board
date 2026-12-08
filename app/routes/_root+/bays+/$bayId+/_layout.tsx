import { requireShift } from "~/models/session.server";
import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { Link, Outlet, useLoaderData } from "@remix-run/react";
import { requireBay } from "~/models/workshop.server";

export const loader = async ({ params, request }: LoaderFunctionArgs) => {
    await requireShift(request);
    return json({ bay: requireBay(params.bayId) });
};

export default function BayLayout() {
    const { bay } = useLoaderData<typeof loader>();
    return (
        <>
            <nav aria-label="Breadcrumb">
                <Link to="/bays">Workshop bays</Link> /{" "}
                <Link to={`/bays/${bay.id}`}>{bay.name}</Link>
            </nav>
            <Outlet />
        </>
    );
}
