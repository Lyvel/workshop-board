import {
    json,
    redirect,
    type LoaderFunctionArgs,
    type ActionFunctionArgs,
} from "@remix-run/node";
import {
    Form,
    useActionData,
    useLoaderData,
    useNavigation,
} from "@remix-run/react";
import { Brand } from "~/components/Board";
import { demoMode, isSignedIn, startShift } from "~/models/session.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
    if (await isSignedIn(request)) return redirect("/bays");
    return json({ demoMode });
};

export const action = async ({ request }: ActionFunctionArgs) => {
    const form = await request.formData();
    if (form.get("passcode") !== (process.env.WORKSHOP_PASSCODE || "2468"))
        return json(
            { error: "That passcode didn’t match. Try again." },
            { status: 401 }
        );
    return startShift();
};

export default function SignIn() {
    const { demoMode } = useLoaderData<typeof loader>();
    const result = useActionData<typeof action>();
    const navigation = useNavigation();
    return (
        <main className="login">
            <div className="login-art">
                <Brand />
                <div className="shutter" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                </div>
                <div className="art-title">
                    Workshop
                    <br />
                    operations<span>.</span>
                </div>
            </div>
            <section className="login-side">
                <Form method="post" className="login-form">
                    <h1>Workshop sign in</h1>
                    <p>Enter your workshop passcode to open the job board.</p>
                    <label htmlFor="passcode">Workshop passcode</label>
                    <input
                        id="passcode"
                        type="password"
                        name="passcode"
                        autoComplete="current-password"
                        required
                        aria-describedby={result ? "login-error" : undefined}
                    />
                    {result && (
                        <p id="login-error" role="alert">
                            {result.error}
                        </p>
                    )}
                    <button disabled={navigation.state !== "idle"}>
                        Open workshop board <span aria-hidden="true">→</span>
                    </button>
                    {demoMode && (
                        <p className="demo">
                            Demo passcode <strong>2468</strong>
                        </p>
                    )}
                </Form>
            </section>
        </main>
    );
}
