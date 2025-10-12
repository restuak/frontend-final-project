interface PropertyDetailInfoProps {
  name: string;
  city: string;
  category: string;
  rating: number;
  description: string;
}

export default function PropertyDetailInfo({
  name,
  city,
  category,
  rating,
  description,
}: PropertyDetailInfoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{name}</h1>
        <p className="text-gray-600">
          {city} · {category}
        </p>
        <p className="text-yellow-500 text-sm">⭐ {rating.toFixed(1)} / 5</p>
      </div>

      <div>
        <h2 className="font-semibold text-lg mb-2">Description</h2>
        <p className="text-sm md:text-base leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
