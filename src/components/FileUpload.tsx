import { useDropzone } from "react-dropzone";
import { Upload, FileText, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onUpload: (file: File) => void;
}

export default function FileUpload({ onUpload }: FileUploadProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles[0]);
      }
    },
  } as any);

  return (
    <Card
      {...getRootProps()}
      className={cn(
        "cursor-pointer border-2 border-dashed transition-all duration-200 hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/20 bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2",
        isDragActive ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20" : "border-border"
      )}
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
        <div className="mb-4 rounded-full bg-indigo-50 dark:bg-indigo-900/30 p-4 text-indigo-600 dark:text-indigo-400">
          <Upload size={32} />
        </div>
        <h3 className="text-xl font-bold text-foreground">Drag & drop your resume</h3>
        <p className="mt-2 text-muted-foreground">
          Only PDF files are supported. High accuracy extraction.
        </p>
        <div className="mt-6 inline-flex items-center rounded-lg border border-border bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-muted">
          <FileText size={16} className="mr-2 text-muted-foreground" />
          Choose File
        </div>
      </div>
    </Card>
  );
}
