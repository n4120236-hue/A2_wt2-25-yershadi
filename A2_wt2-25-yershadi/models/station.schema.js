// One schema is used by create AND update (validate middleware) and by the form (HTML attributes).
export const STATUSES = ["active", "maintenance", "closed"];

export const stationSchema = {
  name: { label: "Name", type: "string", required: true, min: 2, max: 100 },
  district: { label: "District", type: "string", required: true, min: 2, max: 60 },
  address: { label: "Address", type: "string", required: true, min: 5, max: 200 },
  capacity: { label: "Capacity", type: "integer", required: true, min: 1, max: 100 },
  availableBikes: { label: "Available bikes", type: "integer", required: true, min: 0, max: 100 },
  status: { label: "Status", type: "enum", required: true, values: STATUSES },
  openedAt: { label: "Opened at", type: "date", required: true, min: "2015-01-01", max: "2100-12-31" },
  notes: { label: "Notes", type: "string", min: 0, max: 500 },
};
