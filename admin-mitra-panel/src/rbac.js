// Role-based access control for department staff.
// head: runs the department (approve, upload, manage the team)
// approver: approve and reject
// member: prepares requests (notes, files) but cannot approve
// viewer: read only
const ROLES = {
  head: ['view', 'edit', 'approve', 'upload', 'team'],
  approver: ['view', 'edit', 'approve', 'upload'],
  member: ['view', 'edit', 'upload'],
  viewer: ['view'],
};
const ROLE_LABEL = { head: 'Department head', approver: 'Approver', member: 'Member', viewer: 'Viewer' };
const can = (role, perm) => (ROLES[role] || []).includes(perm);
const perms = (role) => ROLES[role] || [];
module.exports = { ROLES, ROLE_LABEL, can, perms };
