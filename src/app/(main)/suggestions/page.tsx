import { PageHeader } from "@/components/page-header";
import SuggestionGenerator from "@/components/suggestion-generator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle } from "lucide-react";

export default function SuggestionsPage() {
    return (
        <div className="mx-auto w-full max-w-3xl">
            <PageHeader
                title="AI Remedy Suggestions"
                description="Get personalized suggestions to discuss with your doctor."
            />
            <Alert variant="destructive" className="mb-6 bg-accent/20 border-accent/50 text-accent-foreground/80">
                <AlertTriangle className="h-4 w-4 !text-accent-foreground/80" />
                <AlertTitle className="font-bold">Disclaimer</AlertTitle>
                <AlertDescription>
                    These suggestions are AI-generated and for informational purposes only. Always consult with a qualified healthcare provider before making any health decisions or trying new remedies.
                </AlertDescription>
            </Alert>
            <SuggestionGenerator />
        </div>
    );
}
