import { redirect } from "next/navigation";

export default function EditRedirect({ params }: { params: { id: string } }) {
  const { id } = params;
  redirect(`/listing/${id}/edit`);
}
