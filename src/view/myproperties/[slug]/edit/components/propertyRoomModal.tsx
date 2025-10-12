import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BE_URL, CLOUDINARY_CLOUD_NAME } from "@/configs/config";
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
import { Loader2, Trash2, UploadCloud } from "lucide-react";
import useAuthStore from "@/store/authstore";
import {
  PropertyEditOption,
  PropertyRoomModalProps,
} from "@/interface/view/myPropertiesEdit.types";

const DEFAULT_CLOUD_NAME = CLOUDINARY_CLOUD_NAME || "dhunj7sj0";

interface RoomFormState {
  name: string;
  description: string;
  capacity: number;
  totalRooms: number;
  size: number;
  basePrice: number;
  bedTypeId: string;
  facilityIds: string[];
}

const INITIAL_STATE: RoomFormState = {
  name: "",
  description: "",
  capacity: 1,
  totalRooms: 1,
  size: 10,
  basePrice: 0,
  bedTypeId: "",
  facilityIds: [],
};

export default function PropertyRoomModal({
  open,
  onClose,
  slug,
  room,
  onSaved,
}: PropertyRoomModalProps) {
  const { token } = useAuthStore();

  const [form, setForm] = useState<RoomFormState>(INITIAL_STATE);
  const [bedTypes, setBedTypes] = useState<PropertyEditOption[]>([]);
  const [facilities, setFacilities] = useState<PropertyEditOption[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadingOptions, setLoadingOptions] = useState(false);

  const modeLabel = useMemo(() => (room ? "Edit Room" : "Add New Room"), [room]);

  useEffect(() => {
    if (!open) return;
    const fetchOptions = async () => {
      setLoadingOptions(true);
      try {
        const res = await fetch(`${BE_URL}api/properties?options=true`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setBedTypes(data.bed_types || []);
          setFacilities(data.facilities || []);
        }
      } catch (error) {
        console.error("Failed to fetch room options", error);
      } finally {
        setLoadingOptions(false);
      }
    };

    void fetchOptions();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const initial: RoomFormState = {
      name: room?.name ?? "",
      description: room?.description ?? "",
      capacity: room?.capacity ?? 1,
      totalRooms: room?.total_rooms ?? 1,
      size: 10,
      basePrice: room?.price ?? 0,
      bedTypeId: (room as { bed_type_id?: string })?.bed_type_id ?? "",
      facilityIds: Array.isArray((room as { facilities?: string[] })?.facilities)
        ? ((room as { facilities?: string[] })?.facilities as string[])
        : [],
    };
    setForm(initial);
    setFiles([]);
    setPreviews(room?.images ?? []);
  }, [open, room]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const list = event.target.files;
    if (!list) return;
    const selected = Array.from(list);
    setFiles(selected);
    const previewUrls = selected.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...previewUrls]);
  };

  const handleImageDelete = (url: string) => {
    setPreviews((prev) => prev.filter((image) => image !== url));
  };

  const uploadImages = async (): Promise<string[]> => {
    if (!files.length) return [];
    const urls: string[] = [];
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", "unsigned_default");
      try {
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${DEFAULT_CLOUD_NAME}/image/upload`,
          {
            method: "POST",
            body: formData,
          }
        );
        const data = await res.json();
        if (data.secure_url) {
          urls.push(data.secure_url);
        }
      } catch (error) {
        console.error("Failed to upload image", error);
      }
    }
    return urls;
  };

  const handleSubmit = async () => {
    if (!token) {
      alert("Please login again.");
      return;
    }
    if (!form.name) {
      alert("Room name is required.");
      return;
    }

    try {
      setSaving(true);
      const newUrls = await uploadImages();
      const existingUrls = previews.filter((preview) => preview.startsWith("http"));
      const pictures = [...existingUrls, ...newUrls];

      const payload = {
        name: form.name,
        description: form.description,
        base_price: Number(form.basePrice) || 0,
        capacity: Number(form.capacity) || 1,
        size: Number(form.size) || 10,
        total_rooms: Number(form.totalRooms) || 1,
        bed_type_id: form.bedTypeId,
        facility_ids: form.facilityIds,
        pictures,
      };

      const endpoint = room
        ? `${BE_URL}api/properties/${slug}/rooms/${room.id}`
        : `${BE_URL}api/properties/${slug}/rooms`;
      const method = room ? "PUT" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (response.ok && result.success) {
        onSaved();
        onClose();
      } else {
        alert(result.message || "Failed to save room");
      }
    } catch (error) {
      console.error("Failed to save room", error);
      alert("Error saving room");
    } finally {
      setSaving(false);
    }
  };

  const closeDialog = () => {
    if (!saving) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={closeDialog}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{modeLabel}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Room Name</Label>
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
              <Label>Capacity</Label>
              <Input
                type="number"
                value={form.capacity}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    capacity: Number(event.target.value) || 1,
                  }))
                }
              />
            </div>
            <div>
              <Label>Total Rooms</Label>
              <Input
                type="number"
                value={form.totalRooms}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    totalRooms: Number(event.target.value) || 1,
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
                    size: Number(event.target.value) || 10,
                  }))
                }
              />
            </div>
            <div>
              <Label>Base Price (Rp)</Label>
              <Input
                type="number"
                value={form.basePrice}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    basePrice: Number(event.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>

          <div>
            <Label>Bed Type</Label>
            <select
              value={form.bedTypeId}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, bedTypeId: event.target.value }))
              }
              className="w-full rounded-md border bg-[#FFFAFA] p-2"
            >
              <option value="">Select bed type</option>
              {bedTypes.map((bed) => (
                <option key={bed.id} value={bed.id}>
                  {bed.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Facilities</Label>
            <div className="grid max-h-40 grid-cols-2 gap-2 overflow-y-auto rounded-md border bg-[#FFFAFA] p-3 text-sm">
              {facilities.map((facility) => {
                const checked = form.facilityIds.includes(facility.id);
                return (
                  <label key={facility.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          facilityIds: event.target.checked
                            ? [...prev.facilityIds, facility.id]
                            : prev.facilityIds.filter((id) => id !== facility.id),
                        }))
                      }
                    />
                    {facility.name}
                  </label>
                );
              })}
              {loadingOptions && (
                <p className="text-xs text-gray-500">Loading options...</p>
              )}
            </div>
          </div>

          <div>
            <Label>Room Photos</Label>
            <div className="mb-3 grid grid-cols-3 gap-2">
              {previews.map((src, index) => (
                <div key={src + index} className="relative overflow-hidden rounded-md border">
                  <Image
                    src={src}
                    alt={`room-${index}`}
                    width={220}
                    height={150}
                    className="h-24 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleImageDelete(src)}
                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-dashed p-2">
              <UploadCloud size={16} />
              <Input type="file" multiple accept="image/*" onChange={handleFileChange} />
            </div>
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={saving}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-[#C53678] text-white hover:bg-[#a72d65]"
          >
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {room ? "Save Changes" : "Create Room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
