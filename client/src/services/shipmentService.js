import API_URL, { getAuthHeaders, requestJson } from "./http";

// ─── Query Builder ────────────────────────────────────────────────────────────
// Turns a filters object into a URL query string.
// Arrays become repeated params: ?cities=Algiers&cities=Oran
// Undefined / null / empty arrays are skipped (→ "no filter" = get all)
const buildQuery = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      // Only append if the array actually has values
      value.forEach((v) => {
        if (v !== undefined && v !== null && v !== "") params.append(key, v);
      });
    } else if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });

  return params.toString();
};

// ─── Map frontend filter state → backend param names ─────────────────────────
// Adjust these keys to match exactly what your backend expects.
const mapFiltersToParams = (filters = {}) => {
  const mapped = {};

  // Locations
  if (filters.origins?.length)      mapped.origin      = filters.origins;
  if (filters.destinations?.length) mapped.destination = filters.destinations;
  if (filters.waypoints?.length)    mapped.waypoints   = filters.waypoints;

  // Categories
  if (filters.productTypes?.length) mapped.productType = filters.productTypes;
  if (filters.vehicleTypes?.length) mapped.vehicleType = filters.vehicleTypes;

  // Status
  if (filters.status) mapped.status = filters.status;

  // Price
  if (filters.priceMin > 0)           mapped.minPrice = filters.priceMin;
  if (filters.priceMax < 500_000)     mapped.maxPrice = filters.priceMax;

  // Quantity
  if (filters.minQuantity !== "") mapped.minQuantity = filters.minQuantity;
  if (filters.maxQuantity !== "") mapped.maxQuantity = filters.maxQuantity;

  // Weight
  if (filters.minWeight !== "") mapped.minWeight = filters.minWeight;
  if (filters.maxWeight !== "") mapped.maxWeight = filters.maxWeight;

  // Size
  if (filters.minSize !== "") mapped.minSize = filters.minSize;
  if (filters.maxSize !== "") mapped.maxSize = filters.maxSize;

  // Date range
  if (filters.afterDate)  mapped.afterDate  = filters.afterDate;
  if (filters.beforeDate) mapped.beforeDate = filters.beforeDate;

  return mapped;
};

// ─── Core fetch (used by both "load all" and "apply filters") ─────────────────
// Pass no arguments → fetches everything.
// Pass a filters object → backend filters the result.
export const getShipments = async (filters = {}) => {
  const params  = mapFiltersToParams(filters);
  const query   = buildQuery(params);
  const url     = query ? `${API_URL}/shipments?${query}` : `${API_URL}/shipments`;

  const data = await requestJson(
    url,
    { method: "GET", headers: getAuthHeaders() },
    { fallbackMessage: "Failed to fetch shipments", authAware: true }
  );

  return Array.isArray(data?.shipments) ? data.shipments : [];
};

// ─── My shipments (unchanged) ─────────────────────────────────────────────────
export const getMyShipments = async (filters = {}) => {
  const params = mapFiltersToParams(filters);
  const query  = buildQuery(params);
  const url    = query ? `${API_URL}/shipments/me?${query}` : `${API_URL}/shipments/me`;

  const data = await requestJson(
    url,
    { method: "GET", headers: getAuthHeaders() },
    { fallbackMessage: "Failed to fetch shipments", authAware: true }
  );

  return Array.isArray(data?.shipments) ? data.shipments : [];
};

// ─── Create ───────────────────────────────────────────────────────────────────
export const createShipment = async (payload) => {
  return requestJson(
    `${API_URL}/shipments`,
    { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(payload) },
    { fallbackMessage: "Failed to create shipment", authAware: true }
  );
};

// ─── Update ───────────────────────────────────────────────────────────────────
export const updateShipment = async (payload) => {
  const data = await requestJson(
    `${API_URL}/shipments`,
    { method: "PATCH", headers: getAuthHeaders(), body: JSON.stringify(payload) },
    { fallbackMessage: "Failed to update shipment", authAware: true }
  );
  return data?.data || data;
};

// ─── Delete ───────────────────────────────────────────────────────────────────
export const deleteShipment = async (shipmentId) => {
  return requestJson(
    `${API_URL}/shipments/${encodeURIComponent(String(shipmentId))}`,
    { method: "DELETE", headers: getAuthHeaders() },
    { fallbackMessage: "Failed to delete shipment", authAware: true }
  );
};