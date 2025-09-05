'use client';

import { useSymptomData } from "@/hooks/use-symptom-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { downloadAsCsv } from "@/lib/export";

export default function DataManager() {
  const { entries, clearAllData, loading } = useSymptomData();
  const { toast } = useToast();

  const handleExport = () => {
    if (entries.length === 0) {
      toast({
        title: "No Data to Export",
        description: "Log some symptoms before exporting.",
        variant: "destructive",
      });
      return;
    }
    downloadAsCsv(entries, "healthlocke_symptom_history");
    toast({
      title: "Export Successful",
      description: "Your symptom history has been downloaded as a CSV file.",
    });
  };

  const handleClear = () => {
    clearAllData();
    toast({
      title: "Data Cleared",
      description: "All your symptom data has been deleted.",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">Data Management</CardTitle>
        <CardDescription>Export or delete all your locally stored symptom data.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h3 className="font-semibold">Export Data</h3>
                <p className="text-sm text-muted-foreground">Download all your entries as a CSV file.</p>
            </div>
            <Button variant="outline" onClick={handleExport} disabled={loading || entries.length === 0}>
                <Download className="mr-2 h-4 w-4" />
                Export
            </Button>
        </div>
         <div className="flex flex-col gap-4 rounded-lg border border-destructive p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <h3 className="font-semibold text-destructive">Clear All Data</h3>
                <p className="text-sm text-destructive/90">Permanently delete all symptom history from this device.</p>
            </div>
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={loading || entries.length === 0}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Clear Data
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete all your symptom data from this device.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClear} className="bg-destructive hover:bg-destructive/90">Continue</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
