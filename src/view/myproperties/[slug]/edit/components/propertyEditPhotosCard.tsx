import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2, UploadCloud } from "lucide-react";

interface PropertyEditPhotosCardProps {
  previews: string[];
  isSaving: boolean;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (url: string) => void;
  onSave: () => void;
}

export default function PropertyEditPhotosCard({
  previews,
  isSaving,
  onUpload,
  onRemove,
  onSave,
}: PropertyEditPhotosCardProps) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="space-y-5 p-6">
        <div>
          <Label>Property Photos</Label>
          <p className="text-xs text-gray-500">
            Upload clear photos of rooms and exterior.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {previews.map((src, index) => (
            <div
              key={src + index}
              className="group relative overflow-hidden rounded-lg border"
            >
              <Image
                src={src}
                alt={`property-${index}`}
                width={320}
                height={200}
                className="h-32 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(src)}
                className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-dashed p-3">
          <UploadCloud size={18} />
          <Input type="file" multiple accept="image/*" onChange={onUpload} />
        </div>

        <div className="flex justify-end">
          <Button
            onClick={onSave}
            disabled={isSaving}
            className="rounded-xl bg-[#C53678] text-white hover:bg-[#a72d65]"
          >
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
