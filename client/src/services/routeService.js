import API_URL, { getAuthHeaders, requestJson } from "./http";

// ─── Query Builder ────────────────────────────────────────────────────────────
const buildQuery = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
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

  if (filters.origins?.length)      mapped.origin      = filters.origins;
  if (filters.destinations?.length) mapped.destination = filters.destinations;
  if (filters.waypoints?.length)    mapped.waypoints   = filters.waypoints;
  if (filters.region)               mapped.region      = filters.region;
  if (filters.status)               mapped.status      = filters.status;
  if (filters.afterDate)            mapped.afterDate   = filters.afterDate;
  if (filters.beforeDate)           mapped.beforeDate  = filters.beforeDate;
  if (filters.vehicleTypes?.length) mapped.vehicleType = filters.vehicleTypes;
  if (filters.capacityMin !== "")   mapped.capacityMin = filters.capacityMin;
  if (filters.capacityMax !== "")   mapped.capacityMax = filters.capacityMax;
  if (filters.sortBy)               mapped.sortBy      = filters.sortBy;
  if (filters.sortDir)              mapped.sortDir     = filters.sortDir;

  return mapped;
};

// ─── Core fetch — no filters = get all, with filters = backend filters ────────
export const getRoutes = async (filters = {}) => {
  const params = mapFiltersToParams(filters);
  const query  = buildQuery(params);
  const url    = query ? `${API_URL}/routes?${query}` : `${API_URL}/routes`;

  const data = await requestJson(
    url,
    { method: "GET", headers: getAuthHeaders() },
    { fallbackMessage: "Failed to fetch routes", authAware: true }
  );

  return Array.isArray(data?.routes) ? data.routes : [];
};

// ─── My routes ────────────────────────────────────────────────────────────────
export const getMyRoutes = async (filters = {}) => {
  const params = mapFiltersToParams(filters);
  const query  = buildQuery(params);
  const url    = query ? `${API_URL}/routes/me?${query}` : `${API_URL}/routes/me`;

  const data = await requestJson(
    url,
    { method: "GET", headers: getAuthHeaders() },
    { fallbackMessage: "Failed to fetch routes", authAware: true }
  );

  return Array.isArray(data?.routes) ? data.routes : [];
};

// ─── Create ───────────────────────────────────────────────────────────────────
export const createRoute = async (payload) => {
  return requestJson(
    `${API_URL}/routes`,
    { method: "POST", headers: getAuthHeaders(), body: JSON.stringify(payload) },
    { fallbackMessage: "Failed to create route", authAware: true }
  );
};

// ─── Update ───────────────────────────────────────────────────────────────────
export const updateRoute = async (payload) => {
  const data = await requestJson(
    `${API_URL}/routes`,
    { method: "PATCH", headers: getAuthHeaders(), body: JSON.stringify(payload) },
    { fallbackMessage: "Failed to update route", authAware: true }
  );
  return data?.data || data;
};

// ─── Delete ───────────────────────────────────────────────────────────────────
export const deleteRoute = async (routeId) => {
  return requestJson(
    `${API_URL}/routes/${encodeURIComponent(String(routeId))}`,
    { method: "DELETE", headers: getAuthHeaders() },
    { fallbackMessage: "Failed to delete route", authAware: true }
  );
};