import { PageHeader } from "@/components/page-header";
import DataManager from "@/components/data-manager";
import ReminderSettings from "@/components/reminder-settings";

export default function SettingsPage() {
    return (
        <div className="mx-auto w-full max-w-3xl space-y-8">
            <PageHeader
                title="Settings"
                description="Manage your application data and preferences."
            />
            <ReminderSettings />
            <DataManager />
        </div>
    );
}
