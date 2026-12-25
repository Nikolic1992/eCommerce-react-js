import { ProfileSettings } from "@/components/ClerkViews";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

function SettingsPage() {
  useDocumentTitle("Account settings");
  return (
    <>
      <h1 className="mb-8 text-4xl display lg:text-6xl">Settings</h1>
      <ProfileSettings />
    </>
  );
}

export default SettingsPage;
