import { redirect } from "next/navigation";

export default async function RegisterPage({ searchParams }) {
  const query = await searchParams;
  const forwarded = new URLSearchParams();
  for (const [key, value] of Object.entries(query || {})) {
    if (Array.isArray(value)) {
      value.forEach((item) => forwarded.append(key, String(item)));
    } else if (value !== undefined && value !== null) {
      forwarded.set(key, String(value));
    }
  }
  const suffix = forwarded.toString();
  redirect(`/signup${suffix ? `?${suffix}` : ""}`);
}
