import { ChangeEvent } from "react";
import Image from "next/image";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { UploadCloud } from "lucide-react";

interface PropertyCreatePhotosCardProps {
  previews: string[];
  busy: boolean;
  progress: number;
  onFilesChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

export default function PropertyCreatePhotosCard({
  previews,
  busy,
  progress,
  onFilesChange,
}: PropertyCreatePhotosCardProps) {
  return (
    <Card className="rounded-3xl shadow-sm">
      <CardContent className="p-6 space-y-3">
        <Label>Property Photos</Label>
        <p className="text-sm text-gray-500">
          Upload multiple photos showing the exterior, interior, and surrounding
          area. The first image will be used as the main cover photo.
        </p>
        <div className="border border-dashed rounded-xl p-4 flex items-center gap-3">
          <UploadCloud className="h-5 w-5" />
          <Input type="file" multiple accept="image/*" onChange={onFilesChange} />
        </div>

        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {previews.map((src, index) => (
              <Image
                key={index}
                src={src}
                alt={`preview-${index}`}
                width={150}
                height={150}
                className="w-full h-28 object-cover rounded-xl border"
              />
            ))}
          </div>
        )}

        {busy && <Progress value={progress} />}
      </CardContent>
    </Card>
  );
}
