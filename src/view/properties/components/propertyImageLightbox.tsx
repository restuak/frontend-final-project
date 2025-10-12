import { Dialog } from "@headlessui/react";
import Image from "next/image";
import { X } from "lucide-react";

interface PropertyImageLightboxProps {
  image: string | null;
  onClose: () => void;
}

export default function PropertyImageLightbox({
  image,
  onClose,
}: PropertyImageLightboxProps) {
  return (
    <Dialog open={!!image} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/70 flex justify-center items-center p-4">
        <Dialog.Panel className="relative">
          {image && (
            <Image
              src={image}
              alt="popup"
              width={1000}
              height={700}
              className="rounded-xl object-contain max-h-[90vh]"
            />
          )}
          <button
            onClick={onClose}
            className="absolute top-2 right-2 bg-black/60 text-white p-2 rounded-full hover:bg-black"
          >
            <X className="w-5 h-5" />
          </button>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}
