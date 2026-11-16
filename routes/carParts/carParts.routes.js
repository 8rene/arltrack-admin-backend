import {
  getCarPartTypes,
  getCarParts,
  addCarPart,
  editCarPart,
  removeCarPart,
} from "../../controllers/carParts/carParts.controller.js";
import { verifyToken } from "../../middlewares/auth/auth.middleware.js";
import { requireRole, roles } from "../../middlewares/role/role.middleware.js";

// Read: Owner, Supervisor, Admin (Supervisors need the parts list for
// Vehicle Inspections and Bookings).
// Add / edit / delete: Owner, Admin only — Supervisors are read-only.
const allowed = [roles.OWNER, roles.SUPERVISOR, roles.ADMIN];
const writeAllowed = [roles.OWNER, roles.ADMIN];

export const registerCarPartsRoutes = (app) => {
  app.get   ("/api/car-parts/types",     verifyToken, requireRole(allowed), getCarPartTypes);
  app.get   ("/api/car-parts/car/:carID", verifyToken, requireRole(allowed), getCarParts);
  app.post  ("/api/car-parts",           verifyToken, requireRole(writeAllowed), addCarPart);
  app.put   ("/api/car-parts/:id",       verifyToken, requireRole(writeAllowed), editCarPart);
  app.delete("/api/car-parts/:id",       verifyToken, requireRole(writeAllowed), removeCarPart);
};