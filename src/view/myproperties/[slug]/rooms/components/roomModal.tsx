import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Trash2 } from "lucide-react";
import { Dispatch, SetStateAction, useMemo } from "react";
import { PropertyRoomFormState } from "@/interface/view/myPropertiesRoom.types";

interface RoomModalProps {
  open: boolean;
  isEditing: boolean;
  uploading: boolean;
  form: PropertyRoomFormState;
  setForm: Dispatch<SetStateAction<PropertyRoomFormState>>;
  onClose: () => void;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (url: string) => void;
  onSubmit: () => Promise<boolean> | boolean;
}

export default function RoomModal({
  open,
  isEditing,
  uploading,
  form,
  setForm,
  onClose,
  onUpload,
  onRemoveImage,
  onSubmit,
}: RoomModalProps) {
  const title = useMemo(
    () => (isEditing ? "Edit Room" : "Add Room"),
    [isEditing]
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
            />
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, description: event.target.value }))
              }
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <Label>Base Price</Label>
              <Input
                type="number"
                value={form.base_price}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    base_price: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <Label>Capacity</Label>
              <Input
                type="number"
                value={form.capacity}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    capacity: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <Label>Size (m²)</Label>
              <Input
                type="number"
                value={form.size}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    size: event.target.value,
                  }))
                }
              />
            </div>
            <div>
              <Label>Total Rooms</Label>
              <Input
                type="number"
                value={form.total_rooms}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    total_rooms: event.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div>
            <Label>Photos</Label>
            <p className="text-xs text-gray-500">
              Upload a cover and supporting images for this room.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
              {form.pictures.map((url) => (
                <div key={url} className="group relative overflow-hidden rounded-lg border">
                  <Image
                    src={url}
                    alt="room"
                    width={300}
                    height={200}
                    className="h-28 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => onRemoveImage(url)}
                    className="absolute right-2 top-2 rounded-full bg-black/60 p-1 text-white opacity-0 transition group-hover:opacity-100"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-col gap-2 rounded-lg border border-dashed p-4 text-sm">
              <Input type="file" accept="image/*" onChange={onUpload} />
              {uploading && (
                <span className="flex items-center gap-2 text-xs text-gray-500">
                  <Loader2 className="h-3 w-3 animate-spin" /> Uploading...
                </span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4">
          <DialogClose asChild>
            <Button variant="outline">Cancel</Button>
          </DialogClose>
          <Button
            onClick={() => void onSubmit()}
            className="bg-[#C53678] text-white hover:bg-[#a72d65]"
          >
            {isEditing ? "Save Changes" : "Create Room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
