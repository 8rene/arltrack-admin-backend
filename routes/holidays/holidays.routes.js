import {
  getHolidays,
  addHoliday,
  editHoliday,
  removeHoliday,
  retraceHolidays,
} from "../../controllers/holidays/holidays.controller.js";
import { verifyToken } from "../../middlewares/auth/auth.middleware.js";
import { requireRole, roles } from "../../middlewares/role/role.middleware.js";

// View: Owner, Admin, Supervisor (Supervisors need it for Car Tracking).
// Add / edit / retrace / delete: Owner, Admin only — Supervisors are read-only.
const allowed = [roles.OWNER, roles.ADMIN, roles.SUPERVISOR];
const writeAllowed = [roles.OWNER, roles.ADMIN];
const deleteAllowed = writeAllowed;

export const registerHolidaysRoutes = (app) => {
  app.get   ("/api/holidays",         verifyToken, requireRole(allowed),       getHolidays);
  app.post  ("/api/holidays",         verifyToken, requireRole(writeAllowed),  addHoliday);
  // "retrace" is registered before "/:id" so it is never captured as an id.
  app.post  ("/api/holidays/retrace", verifyToken, requireRole(writeAllowed),  retraceHolidays);
  app.put   ("/api/holidays/:id",     verifyToken, requireRole(writeAllowed),  editHoliday);
  app.delete("/api/holidays/:id",     verifyToken, requireRole(deleteAllowed), removeHoliday);
};