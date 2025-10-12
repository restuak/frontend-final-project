import Image from "next/image";
import { Input } from "@/components/ui/input";
import { UploadCloud, Trash2 } from "lucide-react";

interface RoomPhotosSectionProps {
  previews: string[];
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: (url: string) => void;
}

export default function RoomPhotosSection({
  previews,
  onUpload,
  onRemove,
}: RoomPhotosSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border bg-white p-6 shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-[#25171A]">Room Photos</h2>
        <p className="text-sm text-gray-500">
          Upload at least one high-quality photo. Drag to reorder once uploaded.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {previews.map((src, index) => (
          <div
            key={src + index}
            className="group relative overflow-hidden rounded-lg border"
          >
            <Image
              src={src}
              alt={`room-${index}`}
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
      <div className="flex items-center gap-3 rounded-xl border border-dashed p-3 text-sm">
        <UploadCloud size={18} />
        <Input type="file" multiple accept="image/*" onChange={onUpload} />
      </div>
    </section>
  );
}
