export const formatDate = (date) => {
  if (!date) return "Flexible";

  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(date));
};