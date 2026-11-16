import {
  getAddresses,
  addAddress,
  editAddress,
  removeAddress,
  saveAddressChanges,
} from "../../controllers/addresses/addresses.controller.js";
import { verifyToken } from "../../middlewares/auth/auth.middleware.js";
import { requireRole, roles } from "../../middlewares/role/role.middleware.js";

// View: Owner, Admin, Supervisor. Add / edit / batch save / delete: Owner, Admin
// only — Supervisors are read-only.
const allowed = [roles.OWNER, roles.ADMIN, roles.SUPERVISOR];
const writeAllowed = [roles.OWNER, roles.ADMIN];
const deleteAllowed = writeAllowed;

// :level is one of regions | provinces | municipalities | barangays.
export const registerAddressesRoutes = (app) => {
  app.get   ("/api/addresses",            verifyToken, requireRole(allowed),       getAddresses);
  // Must come BEFORE "/api/addresses/:level", or "batch" would be read as a level name.
  app.post  ("/api/addresses/batch",      verifyToken, requireRole(writeAllowed),  saveAddressChanges);
  app.post  ("/api/addresses/:level",     verifyToken, requireRole(writeAllowed),  addAddress);
  app.put   ("/api/addresses/:level/:id", verifyToken, requireRole(writeAllowed),  editAddress);
  app.delete("/api/addresses/:level/:id", verifyToken, requireRole(deleteAllowed), removeAddress);
};