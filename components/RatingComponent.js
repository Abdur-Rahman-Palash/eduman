"use client";

export default function RatingComponent({ value = 0, onChange = () => {}, readonly = false }) {
  const handleClick = (rating) => {
    if (!readonly) {
      onChange(rating);
    }
  };

  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => handleClick(star)}
          disabled={readonly}
          className={`text-3xl transition-all ${
            star <= value
              ? "text-yellow-400"
              : "text-gray-300 hover:text-yellow-200"
          } ${readonly ? "cursor-default" : "cursor-pointer"}`}
        >
          ★
        </button>
      ))}
      <span className="ml-2 text-sm font-medium text-gray-700">
        {value > 0 ? `${value}/5` : "Rate this course"}
      </span>
    </div>
  );
}
