import { PageHeader } from "@/components/page-header";
import SymptomHistory from "@/components/symptom-history";

export default function HistoryPage() {
    return (
        <div className="mx-auto w-full">
            <PageHeader 
                title="Symptom History"
                description="Visualize and browse your symptom trends over time."
            />
            <SymptomHistory />
        </div>
    );
}
