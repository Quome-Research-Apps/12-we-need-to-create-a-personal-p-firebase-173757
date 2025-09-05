import { PageHeader } from "@/components/page-header";
import SymptomLogger from "@/components/symptom-logger";
import RecentLogs from "@/components/recent-logs";

export default function DashboardPage() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <PageHeader
        title="Dashboard"
        description="Log your symptoms for today and see your recent entries."
      />
      <div className="space-y-8">
        <SymptomLogger />
        <RecentLogs />
      </div>
    </div>
  );
}
