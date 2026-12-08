import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { Form, NavLink, Outlet, useLoaderData } from "@remix-run/react";
import { Brand } from "~/components/Board";
import { requireShift } from "~/models/session.server";
import { listBays } from "~/models/workshop.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
    await requireShift(request);
    return json({ bays: listBays() });
};

export default function WorkshopLayout() {
    const { bays } = useLoaderData<typeof loader>();
    return (
        <div className="shell">
            <aside>
                <Brand />
                <nav aria-label="Workshop navigation">
                    <NavLink end to="/bays">
                        <span aria-hidden="true">▦</span> Overview
                    </NavLink>
                    <div className="nav-label">Workshop bays</div>
                    {bays.map((bay) => (
                        <NavLink key={bay.id} to={`/bays/${bay.id}`}>
                            <span aria-hidden="true">▤</span>
                            {bay.name}
                        </NavLink>
                    ))}
                </nav>
                <Form action="/sign-out" method="post">
                    <button className="sign-out">Sign out ↗</button>
                </Form>
            </aside>
            <main className="workspace">
                <Outlet />
            </main>
        </div>
    );
}
