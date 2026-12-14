# Roles and access (RBAC)

Every admin request is checked on the server against the signed-in person's role. Hiding a button is only a courtesy; calling the API directly is refused too. A route that is not on the permission list is refused for everyone.

## How it works
- A **permission** is one action, like `pages.edit`. A **role** is a named set of permissions. Each user has one role.
- Roles and accounts are read from the database on every request (a 10-second cache that is cleared whenever you change a role or user). Changing a role, disabling a user or deleting one takes effect at once, and a disabled user is signed out on their next click.
- **Administrator** (`*`) has every permission. Built-in roles cannot be edited or deleted. Make a custom role in **Roles and access** for anything else.
- Granting a "change" permission also grants the matching "see" permission.
- **No escalation:** you can only give a role, or put permissions in a role, that are no stronger than your own. You cannot change, disable or delete a user who has more access than you, and you cannot change your own role or disable yourself.
- **Last administrator:** the system refuses to disable, demote or delete the last active administrator.
- Denied attempts to change something are written to the activity log.

## Permissions
| Area | Permission | Allows |
|---|---|---|
| Requests | requests.view / manage / export / delete | See, change status and notes, download CSV, delete |
| Website | pages.view / pages.edit | See, edit text, sections and pages |
| | seo.view | SEO check |
| | company.view / company.edit | Company details |
| | media.view / media.manage | Images |
| | design.edit | Colours, fonts, design |
| People | exit.view / exit.manage | Exit documents and employee accounts |
| | apps.view / apps.manage | Applications and approvals |
| | depts.view / depts.manage | Departments and department members |
| Access | users.view / users.manage | Users |
| | roles.view / roles.manage | Roles |
| System | settings.manage | Settings, maintenance mode |
| | activity.view | Activity log |
| | privacy.manage | Export or erase personal data |

## Built-in roles
| Role | Can do |
|---|---|
| Administrator | Everything |
| Editor | Edit pages and images, answer requests, see SEO and company details (cannot delete requests) |
| Marketing | Edit pages, design, images, company details, see requests |
| Support | Answer and download requests |
| HR manager | Exit documents, applications, see departments and requests |
| Read-only | Look at most things, change nothing |

Department staff (the `/staff/` sign-in) and employees (`/portal/`) have their own separate roles and are not affected.

## Changing behaviour from before
Editors used to be able to delete requests and open some pages freely. They now keep editing and answering, but deleting requests needs `requests.delete`. Give it to a custom role if you want it back.
