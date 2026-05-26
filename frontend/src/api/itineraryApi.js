import api from "./axios";

export const generateItinerary = async (file) => {
  const formData = new FormData();
  formData.append("document", file);

  const { data } = await api.post("/itineraries/generate", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return data;
};

export const getItineraries = async () => {
  const { data } = await api.get("/itineraries");
  return data;
};

export const getItinerary = async (id) => {
  const { data } = await api.get(`/itineraries/${id}`);
  return data;
};

export const deleteItinerary = async (id) => {
  const { data } = await api.delete(`/itineraries/${id}`);
  return data;
};

export const toggleItineraryShare = async (id) => {
  const { data } = await api.patch(`/itineraries/${id}/share`);
  return data;
};

export const regenerateItinerary = async (id) => {
  const { data } = await api.post(`/itineraries/${id}/regenerate`);
  return data;
};

export const getPublicItinerary = async (shareId) => {
  const { data } = await api.get(`/public/itineraries/${shareId}`);
  return data;
};