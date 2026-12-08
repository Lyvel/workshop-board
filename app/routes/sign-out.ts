import type { ActionFunctionArgs } from "@remix-run/node";
import { endShift } from "~/models/session.server";

export const action = ({ request }: ActionFunctionArgs) => endShift(request);
