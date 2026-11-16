import {
  getCodingRules,
  addCodingRule,
  addCodingCity,
  editCodingRule,
  removeCodingRule,
  removeCodingCity,
  renameCodingCity,
} from "../../controllers/codingRules/codingRules.controller.js";
import { verifyToken } from "../../middlewares/auth/auth.middleware.js";
import { requireRole, roles } from "../../middlewares/role/role.middleware.js";

// View: Owner, Admin, Supervisor. Add / edit / rename / delete: Owner, Admin only
// — Supervisors are read-only.
const allowed = [roles.OWNER, roles.ADMIN, roles.SUPERVISOR];
const writeAllowed = [roles.OWNER, roles.ADMIN];
const deleteAllowed = writeAllowed;

export const registerCodingRulesRoutes = (app) => {
  app.get   ("/api/coding-rules",      verifyToken, requireRole(allowed),       getCodingRules);
  app.post  ("/api/coding-rules",      verifyToken, requireRole(writeAllowed),  addCodingRule);
  // "city" is registered before "/:id" so it is never captured as an id.
  app.post  ("/api/coding-rules/city", verifyToken, requireRole(writeAllowed),  addCodingCity);
  // Rename a whole city. Two path segments, so it never collides with "/:id".
  app.put   ("/api/coding-rules/city/:city", verifyToken, requireRole(writeAllowed),  renameCodingCity);
  app.put   ("/api/coding-rules/:id",  verifyToken, requireRole(writeAllowed),  editCodingRule);
  // Whole city (all its rules). Two path segments, so it never collides with "/:id".
  app.delete("/api/coding-rules/city/:city", verifyToken, requireRole(deleteAllowed), removeCodingCity);
  app.delete("/api/coding-rules/:id",  verifyToken, requireRole(deleteAllowed), removeCodingRule);
};