// Variant 25 — Station: name (unique), latitude, longitude, capacity (1–60),
// availableBikes (0…capacity), isActive.
// ONE schema is used by create AND update (validate middleware) and by the form's HTML attributes.
export const stationSchema = {
  name: { label: "Name", type: "string", required: true, min: 2, max: 100 },
  latitude: { label: "Latitude", type: "number", required: true, min: -90, max: 90 },
  longitude: { label: "Longitude", type: "number", required: true, min: -180, max: 180 },
  capacity: { label: "Capacity", type: "integer", required: true, min: 1, max: 60 },
  // upper bound 60 here; "availableBikes <= capacity" is a business rule (service layer)
  availableBikes: { label: "Available bikes", type: "integer", required: true, min: 0, max: 60 },
  isActive: { label: "Active", type: "boolean", required: true },
};
