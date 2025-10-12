import Image from "next/image";

interface PropertyDetailGalleryProps {
  images: string[];
  name: string;
  onImageClick: (url: string) => void;
}

export default function PropertyDetailGallery({
  images,
  name,
  onImageClick,
}: PropertyDetailGalleryProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {images.slice(0, 5).map((img, index) => (
        <div
          key={index}
          className={`relative ${
            index === 0 ? "col-span-2 md:col-span-2 row-span-2" : ""
          }`}
        >
          <Image
            src={img || "/img/default-property.jpg"}
            alt={name}
            width={800}
            height={500}
            className="rounded-lg object-cover w-full h-[180px] md:h-[240px] lg:h-[280px] cursor-pointer hover:opacity-80 transition"
            onClick={() => onImageClick(img)}
          />
        </div>
      ))}
    </div>
  );
}
