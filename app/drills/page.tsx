import { redirect } from "next/navigation";
import { getSet, listPath } from "../_lib/problem-set";

export default function Page() {
  redirect(listPath(getSet("drills")));
}
