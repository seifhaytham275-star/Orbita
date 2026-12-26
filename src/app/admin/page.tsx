import AdminConsole from "./admin-console";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Orbita Admin Console",
  robots: { index: false, follow: false }
};

export default function AdminPage() {
  return <AdminConsole />;
}
