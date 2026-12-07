import { redirect } from "next/navigation";

export default function RootAccessRedirect() {
  redirect("/developer");
}
