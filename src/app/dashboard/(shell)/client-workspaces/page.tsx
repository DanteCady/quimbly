import { redirect } from "next/navigation";

export default function ClientWorkspacesRedirect() {
  redirect("/dashboard/clients");
}
