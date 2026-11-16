import {
  getPricingForCar,
  getPricingForPart,
  setPricingForPart,
  removePricingForPart,
} from "../../controllers/carPartPricing/carPartPricing.controller.js";
import { verifyToken } from "../../middlewares/auth/auth.middleware.js";
import { requireRole, roles } from "../../middlewares/role/role.middleware.js";

// Read: Owner, Supervisor, Admin (Maintenance shows part prices).
// Set / remove a part's price: Owner, Admin only — matches routes/carParts.
const allowed = [roles.OWNER, roles.SUPERVISOR, roles.ADMIN];
const writeAllowed = [roles.OWNER, roles.ADMIN];

export const registerCarPartPricingRoutes = (app) => {
  app.get   ("/api/car-part-pricing/car/:carID",       verifyToken, requireRole(allowed), getPricingForCar);
  app.get   ("/api/car-part-pricing/part/:carPartID",  verifyToken, requireRole(allowed), getPricingForPart);
  app.put   ("/api/car-part-pricing/part/:carPartID",  verifyToken, requireRole(writeAllowed), setPricingForPart);
  app.delete("/api/car-part-pricing/part/:carPartID",  verifyToken, requireRole(writeAllowed), removePricingForPart);
};