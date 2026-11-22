import {
  getCars,
  getCar,
  createCar,
  editCar,
  changeCarStatus,
  getStatusChangePreview,
  removeCar,
  getCarPricing,
  addCarPricing,
  editCarPricing,
  removeCarPricing,
  replaceCarPricing,
  getBrands,
  createBrand,
  updateBrand,
  removeBrand,
  getModels,
  createModel,
  updateModel,
  removeModel,
  setCarImage,
} from "../../controllers/fleet/fleet.controller.js";
import { verifyToken }            from "../../middlewares/auth/auth.middleware.js";
import { requireRole, roles }     from "../../middlewares/role/role.middleware.js";

// Everyone on staff can READ the fleet; only Owner and Admin can change or delete it.
const allowed      = [roles.OWNER, roles.SUPERVISOR, roles.ADMIN];
const writeAllowed = [roles.OWNER, roles.ADMIN];

export const registerFleetRoutes = (app) => {
  // ── Cars ──────────────────────────────────────────
  app.get   ("/api/fleet/cars",                          verifyToken, requireRole(allowed), getCars);
  app.get   ("/api/fleet/cars/:carID",                   verifyToken, requireRole(allowed), getCar);
  app.post  ("/api/fleet/cars",                          verifyToken, requireRole(writeAllowed), createCar);
  app.put   ("/api/fleet/cars/:carID",                   verifyToken, requireRole(writeAllowed), editCar);
  app.get   ("/api/fleet/cars/:carID/status-change-preview", verifyToken, requireRole(allowed), getStatusChangePreview);
  app.patch ("/api/fleet/cars/:carID/status",            verifyToken, requireRole(writeAllowed), changeCarStatus);
  app.delete("/api/fleet/cars/:carID",                   verifyToken, requireRole(writeAllowed), removeCar);

  // ── Images ────────────────────────────────────────
  app.post  ("/api/fleet/cars/:carID/image",             verifyToken, requireRole(writeAllowed), setCarImage);

  // ── Pricing ───────────────────────────────────────
  app.get   ("/api/fleet/cars/:carID/pricing",           verifyToken, requireRole(allowed), getCarPricing);
  app.post  ("/api/fleet/cars/:carID/pricing",           verifyToken, requireRole(writeAllowed), addCarPricing);
  app.put   ("/api/fleet/cars/:carID/pricing/replace",   verifyToken, requireRole(writeAllowed), replaceCarPricing);
  app.put   ("/api/fleet/pricing/:pricingID",            verifyToken, requireRole(writeAllowed), editCarPricing);
  app.delete("/api/fleet/pricing/:pricingID",            verifyToken, requireRole(writeAllowed), removeCarPricing);

  // ── Brands ────────────────────────────────────────
  app.get   ("/api/fleet/brands",                        verifyToken, requireRole(allowed), getBrands);
  app.post  ("/api/fleet/brands",                        verifyToken, requireRole(writeAllowed), createBrand);
  app.put   ("/api/fleet/brands/:brandID",               verifyToken, requireRole(writeAllowed), updateBrand);
  app.delete("/api/fleet/brands/:brandID",               verifyToken, requireRole(writeAllowed), removeBrand);

  // ── Models ────────────────────────────────────────
  app.get   ("/api/fleet/models",                        verifyToken, requireRole(allowed), getModels);
  app.post  ("/api/fleet/models",                        verifyToken, requireRole(writeAllowed), createModel);
  app.put   ("/api/fleet/models/:modelID",               verifyToken, requireRole(writeAllowed), updateModel);
  app.delete("/api/fleet/models/:modelID",               verifyToken, requireRole(writeAllowed), removeModel);
};