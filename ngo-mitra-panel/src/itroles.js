// IT job roles: what each role does and needs. Letters (offer, appointment, relieving, experience) use the matching role.
const express = require('express');
const { q } = require('./db');
const { wrap, clean, V } = require('./util');

const bad = (res, msg, code = 400, extra) => res.status(code).json({ error: msg, ...(extra || {}) });
const FAMILIES = ['Software development', 'Quality and testing', 'Infrastructure and cloud', 'Data and AI', 'Security', 'Design and product', 'Project and delivery', 'Support and operations', 'Leadership'];

// [name, family, aliases, summary, responsibilities, skills, qualification, min years, tools, handover]
const SEED = [
  ['Backend Developer', 'Software development', 'Backend Engineer, Software Engineer (Backend), Java Developer, Node.js Developer, Python Developer',
    'Builds and maintains the server-side logic, databases and APIs that power the product.',
    ['Design and build secure, well-tested APIs and services', 'Model and query databases and tune slow queries', 'Review code and fix defects found in testing and production', 'Write technical documentation for the services you own', 'Work with frontend, QA and DevOps teams to release on time'],
    ['Node.js, Java, Python or Go', 'SQL and one NoSQL database', 'REST and authentication', 'Git and code review', 'Unit and integration testing'], 'B.E. / B.Tech / MCA / B.Sc. (Computer Science or IT) or equal experience', 1, ['Git', 'PostgreSQL', 'Docker', 'Postman'],
    ['Source code and branch status handed over', 'Open tickets and pending reviews reassigned', 'Service and database notes documented', 'Production and repository access removed']],
  ['Frontend Developer', 'Software development', 'Frontend Engineer, UI Developer, React Developer, Web Developer',
    'Builds the screens users see, fast, accessible and responsive.',
    ['Turn designs into responsive, accessible web pages', 'Build reusable components and keep styling consistent', 'Connect screens to backend APIs and handle errors well', 'Test across browsers and devices and fix layout issues', 'Improve page speed and Core Web Vitals'],
    ['HTML, CSS, JavaScript or TypeScript', 'React, Vue or Angular', 'Responsive design and accessibility', 'API integration', 'Browser developer tools'], 'B.E. / B.Tech / BCA / B.Sc. (Computer Science or IT) or equal experience', 1, ['Git', 'Figma', 'Chrome DevTools', 'npm'],
    ['Source code and branch status handed over', 'Design files and component library notes shared', 'Open tickets reassigned', 'Repository and hosting access removed']],
  ['Full-Stack Developer', 'Software development', 'Full Stack Engineer, MERN Developer, Software Developer',
    'Works on both the screens and the server side, and owns features from start to finish.',
    ['Plan and build complete features across frontend, backend and database', 'Write tests and keep the build green', 'Support releases and fix production issues', 'Explain technical choices clearly in reviews and documents', 'Mentor junior developers when asked'],
    ['JavaScript or TypeScript', 'A backend language and SQL', 'REST APIs and authentication', 'Git workflow', 'Basic cloud and deployment'], 'B.E. / B.Tech / MCA / B.Sc. (Computer Science or IT) or equal experience', 2, ['Git', 'Node.js', 'React', 'PostgreSQL'],
    ['Source code and branch status handed over', 'Open features and bugs reassigned', 'Deployment steps documented', 'Repository, cloud and database access removed']],
  ['Mobile App Developer', 'Software development', 'Android Developer, iOS Developer, Flutter Developer, React Native Developer',
    'Builds and maintains mobile apps for Android and iOS.',
    ['Build app screens and features from approved designs', 'Connect the app to backend services securely', 'Fix crashes and performance issues found in testing and in the stores', 'Prepare and publish app releases to the stores', 'Follow platform guidelines for design, privacy and security'],
    ['Kotlin, Swift, Flutter or React Native', 'Mobile UI patterns', 'REST APIs and local storage', 'App store release process', 'Crash and performance tools'], 'B.E. / B.Tech / MCA / BCA or equal experience', 1, ['Android Studio', 'Xcode', 'Git', 'Firebase'],
    ['Source code and signing keys handed over', 'Store accounts and release notes transferred', 'Open tickets reassigned', 'Repository and console access removed']],
  ['QA Engineer', 'Quality and testing', 'Test Engineer, Software Tester, QA Analyst, SDET',
    'Makes sure the product works as promised before users see it.',
    ['Write test cases from requirements and designs', 'Run manual and automated tests and report defects clearly', 'Build and maintain automated test suites', 'Check that fixes work and nothing else broke', 'Share test results and release risks with the team'],
    ['Test design and bug reporting', 'Selenium, Cypress or Playwright', 'API testing', 'SQL basics', 'Agile ways of working'], 'B.E. / B.Tech / BCA / B.Sc. (Computer Science or IT) or equal experience', 1, ['Jira', 'Postman', 'Selenium', 'Cypress'],
    ['Test cases and automation scripts handed over', 'Open defects reassigned', 'Test data and environments documented', 'Tool and test environment access removed']],
  ['DevOps Engineer', 'Infrastructure and cloud', 'Site Reliability Engineer, SRE, Release Engineer, Build Engineer',
    'Keeps builds, releases and servers running smoothly and safely.',
    ['Build and maintain CI/CD pipelines', 'Manage servers, containers and infrastructure as code', 'Monitor systems and respond to incidents', 'Automate repeated work and reduce release time', 'Keep backups, logs and access rules in good order'],
    ['Linux and shell scripting', 'Docker and Kubernetes', 'CI/CD tools', 'Terraform or similar', 'Monitoring and alerting'], 'B.E. / B.Tech / MCA / B.Sc. (Computer Science or IT) or equal experience', 2, ['Docker', 'Kubernetes', 'GitHub Actions', 'Terraform', 'Prometheus'],
    ['Pipelines, runbooks and secrets inventory handed over', 'On-call duties reassigned', 'Cloud, server and registry access removed', 'Shared passwords and keys rotated']],
  ['Cloud Engineer', 'Infrastructure and cloud', 'Cloud Architect, AWS Engineer, Azure Engineer, Cloud Administrator',
    'Designs and runs the cloud setup for the company and its clients.',
    ['Design cloud setups that are secure and cost-aware', 'Create and manage cloud resources and networks', 'Control cloud cost and report on it', 'Plan backups and disaster recovery', 'Help teams move apps to the cloud'],
    ['AWS, Azure or GCP', 'Networking and IAM', 'Infrastructure as code', 'Cost management', 'Security best practices'], 'B.E. / B.Tech / MCA or equal experience; cloud certification preferred', 2, ['AWS Console', 'Terraform', 'CloudWatch', 'Azure Portal'],
    ['Architecture diagrams and account details handed over', 'Cost and billing reports shared', 'Cloud console and API access removed', 'Root and shared credentials rotated']],
  ['Data Engineer', 'Data and AI', 'ETL Developer, Big Data Engineer, Data Pipeline Engineer',
    'Builds the pipelines that collect, clean and store data for analysis.',
    ['Build and monitor data pipelines', 'Design tables and warehouses for reporting', 'Check data quality and fix broken loads', 'Document data sources and how they are transformed', 'Work with analysts and scientists on their data needs'],
    ['SQL and Python', 'ETL and orchestration tools', 'Data warehousing', 'Cloud data services', 'Data quality checks'], 'B.E. / B.Tech / MCA / M.Sc. (Computer Science, Statistics or IT) or equal experience', 2, ['Airflow', 'Spark', 'PostgreSQL', 'dbt'],
    ['Pipeline code, schedules and runbooks handed over', 'Data source details documented', 'Warehouse and pipeline access removed', 'Service accounts and keys rotated']],
  ['Data Analyst', 'Data and AI', 'Business Intelligence Analyst, BI Developer, Reporting Analyst',
    'Turns data into reports and insights that help people decide.',
    ['Pull and clean data from company systems', 'Build dashboards and regular reports', 'Explain findings to non-technical teams', 'Check numbers with owners before sharing', 'Document how each report is calculated'],
    ['SQL', 'Excel and a BI tool such as Power BI or Tableau', 'Basic statistics', 'Clear writing and presentation', 'Attention to detail'], 'Graduate in Statistics, Mathematics, Computer Science, Commerce or equal experience', 1, ['Power BI', 'Tableau', 'SQL', 'Excel'],
    ['Reports, dashboards and queries handed over', 'Report schedules reassigned', 'Data and BI tool access removed']],
  ['Data Scientist', 'Data and AI', 'Machine Learning Engineer, ML Engineer, AI Engineer',
    'Builds models that predict, classify or recommend, and puts them to work.',
    ['Understand the business problem and define what success looks like', 'Prepare data and build, test and compare models', 'Deploy models and watch them for drift', 'Explain results and limits clearly', 'Keep experiments reproducible and documented'],
    ['Python and its data libraries', 'Machine learning and statistics', 'Model deployment', 'SQL', 'Experiment tracking'], 'B.E. / B.Tech / M.Sc. / M.Tech (Computer Science, Statistics, AI) or equal experience', 2, ['Python', 'Jupyter', 'scikit-learn', 'MLflow'],
    ['Notebooks, models and datasets handed over', 'Experiment logs and deployment notes shared', 'Compute and data access removed', 'Keys and tokens rotated']],
  ['Cyber Security Analyst', 'Security', 'Information Security Analyst, SOC Analyst, Security Engineer',
    'Protects company systems and data and responds when something goes wrong.',
    ['Monitor alerts and investigate suspicious activity', 'Run vulnerability scans and track fixes', 'Review access rights and system settings', 'Help teams follow security and privacy policies', 'Lead incident response and write the report'],
    ['Network and system security', 'SIEM and vulnerability tools', 'Incident response', 'Knowledge of ISO 27001 and Indian data protection law', 'Clear reporting'], 'B.E. / B.Tech / MCA / B.Sc. (IT or Cyber Security) or equal experience; security certification preferred', 2, ['SIEM', 'Nessus', 'Wireshark', 'Burp Suite'],
    ['Open incidents and findings handed over', 'Security tool admin access transferred', 'All system access removed and reviewed', 'Shared secrets and keys rotated']],
  ['UI/UX Designer', 'Design and product', 'Product Designer, UX Designer, UI Designer, Visual Designer',
    'Designs products that are clear, attractive and easy to use.',
    ['Research user needs and turn them into flows and wireframes', 'Create visual designs and a consistent design system', 'Hand designs to developers with clear specifications', 'Test designs with users and improve them', 'Keep designs accessible'],
    ['Figma or similar', 'User research and usability testing', 'Visual design and typography', 'Design systems', 'Accessibility basics'], 'Degree or diploma in Design, Computer Science or equal portfolio', 1, ['Figma', 'Miro', 'Adobe Illustrator'],
    ['Design files and libraries handed over', 'Research notes shared', 'Design tool access removed']],
  ['Business Analyst', 'Project and delivery', 'Functional Analyst, Systems Analyst, Product Analyst',
    'Connects what the business needs with what the team builds.',
    ['Gather and write clear requirements', 'Create process maps and user stories', 'Work with developers and testers to clear doubts', 'Check completed work against requirements', 'Keep stakeholders updated'],
    ['Requirement writing', 'Process modelling', 'SQL basics', 'Communication', 'Agile and Jira'], 'Graduate in any stream; MBA or technical degree preferred', 2, ['Jira', 'Confluence', 'Visio', 'Excel'],
    ['Requirement documents and open questions handed over', 'Stakeholder contacts shared', 'Tool access removed']],
  ['Project Manager', 'Project and delivery', 'Delivery Manager, Scrum Master, Technical Project Manager',
    'Plans the work, manages people and risks, and delivers to the client on time.',
    ['Plan scope, schedule, cost and team', 'Run daily and weekly project meetings', 'Track risks and tell clients early about problems', 'Report progress to leadership and clients', 'Make sure quality and contract terms are met'],
    ['Project planning', 'Agile and Scrum', 'Risk and stakeholder management', 'Budgeting', 'Leadership and communication'], 'B.E. / B.Tech / MBA / MCA or equal experience; PMP or Scrum certification preferred', 5, ['Jira', 'MS Project', 'Confluence', 'Slack'],
    ['Plans, status reports and client contacts handed over', 'Open risks and commitments documented', 'Team reporting reassigned', 'Tool and client system access removed']],
  ['Product Manager', 'Design and product', 'Product Owner, Associate Product Manager',
    'Decides what the product should do next, and why.',
    ['Own the product roadmap and priorities', 'Write product requirements with the team', 'Study user feedback and usage data', 'Work with design, engineering and sales on launches', 'Measure results and adjust'],
    ['Product thinking', 'Analytics', 'Roadmapping and prioritisation', 'Stakeholder communication', 'Agile'], 'Graduate in any stream; MBA or technical degree preferred', 4, ['Jira', 'Figma', 'Google Analytics', 'Mixpanel'],
    ['Roadmap, backlog and decisions documented', 'Key stakeholder and customer contacts shared', 'Analytics and tool access removed']],
  ['Technical Support Engineer', 'Support and operations', 'Support Engineer, Helpdesk Engineer, Application Support Engineer, L1 / L2 Support',
    'Helps customers and staff solve technical problems quickly and politely.',
    ['Answer tickets, calls and chats within the agreed time', 'Find the cause of problems and fix or escalate them', 'Record every issue and its fix', 'Write help articles for common questions', 'Tell engineering about problems that repeat'],
    ['Troubleshooting', 'Ticketing tools', 'Basic networking and operating systems', 'Clear, polite communication', 'SQL basics for L2'], 'Diploma or graduate in IT or Computer Science, or equal experience', 0, ['Zendesk', 'Freshdesk', 'TeamViewer', 'Jira Service Management'],
    ['Open tickets reassigned', 'Customer commitments documented', 'Ticketing and remote tool access removed']],
  ['System and Network Administrator', 'Support and operations', 'IT Administrator, Network Engineer, System Engineer',
    'Keeps the office network, computers, email and servers working.',
    ['Set up and maintain computers, network and servers', 'Create and remove user accounts and email', 'Apply updates and take backups', 'Fix hardware and software problems', 'Keep the asset register up to date'],
    ['Windows and Linux administration', 'Networking, firewalls and Wi-Fi', 'Active Directory or similar', 'Backup tools', 'Vendor handling'], 'Diploma or graduate in IT, with CCNA or similar certification preferred', 2, ['Active Directory', 'Cisco', 'Microsoft 365', 'Veeam'],
    ['Admin passwords, asset register and vendor contacts handed over', 'Pending requests reassigned', 'Admin and remote access removed', 'Shared credentials rotated']],
  ['Database Administrator', 'Infrastructure and cloud', 'DBA, Database Engineer',
    'Keeps databases fast, safe and available.',
    ['Install, tune and monitor databases', 'Plan and test backups and restores', 'Manage database users and permissions', 'Help developers with slow queries and design', 'Plan upgrades and migrations'],
    ['PostgreSQL, MySQL, SQL Server or Oracle', 'Backup and recovery', 'Performance tuning', 'Security and access control', 'Scripting'], 'B.E. / B.Tech / MCA / B.Sc. (Computer Science or IT) or equal experience', 3, ['PostgreSQL', 'MySQL', 'pgAdmin', 'Percona Toolkit'],
    ['Database inventory, credentials and backup details handed over', 'Scheduled jobs documented', 'All database access removed', 'Passwords and keys rotated']],
  ['Technical Lead', 'Leadership', 'Tech Lead, Team Lead, Senior Software Engineer',
    'Leads a team of developers, sets technical direction and stays hands-on.',
    ['Plan and split technical work across the team', 'Review code and design choices', 'Mentor developers and help them grow', 'Own quality, security and delivery of the team', 'Work with managers and clients on scope and risk'],
    ['Strong skills in the team\'s main stack', 'System design', 'Code review and mentoring', 'Estimation and planning', 'Communication'], 'B.E. / B.Tech / MCA or equal experience', 6, ['Git', 'Jira', 'CI/CD tools', 'Confluence'],
    ['Architecture notes and open decisions handed over', 'Team reviews and one-to-ones reassigned', 'Repository, cloud and admin access removed']],
  ['Engineering Manager', 'Leadership', 'Head of Engineering, Development Manager, Delivery Head',
    'Manages engineering teams, hiring, budgets and delivery.',
    ['Hire, grow and review the engineering team', 'Plan capacity, budgets and delivery with leadership', 'Set engineering standards for quality and security', 'Resolve conflicts and remove blockers', 'Report to the management on results and risk'],
    ['People management', 'Delivery and budgeting', 'Technical depth', 'Stakeholder management', 'Hiring'], 'B.E. / B.Tech / MCA / MBA or equal experience', 9, ['Jira', 'Confluence', 'Slack', 'Spreadsheets'],
    ['Team, budget and hiring status handed over', 'Review and appraisal records completed', 'Delegated approvals and system access removed']],
];

async function ensureSeed() {
  const done = (await q("SELECT 1 FROM settings WHERE key = 'itroles_seeded'")).rowCount;
  if (done) return;
  const n = (await q('SELECT count(*)::int AS n FROM it_roles')).rows[0].n;
  if (!n) {
    for (const s of SEED) {
      await q('INSERT INTO it_roles (name, family, aliases, summary, responsibilities, skills, qualification, min_years, tools, handover) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT DO NOTHING',
        [s[0], s[1], s[2], s[3], s[4], s[5], s[6], s[7], s[8], s[9]]);
    }
  }
  await q("INSERT INTO settings (key, value) VALUES ('itroles_seeded','1') ON CONFLICT (key) DO NOTHING");
}

const listOf = (v, max, len) => (Array.isArray(v) ? v : String(v || '').split('\n')).map((x) => clean(String(x), len).trim()).filter(Boolean).slice(0, max);
function check(b) {
  const e = {}, o = {};
  o.name = clean(b.name, 80).trim(); if (o.name.length < 2) e.name = 'Enter the role name.'; else if (!V.noMarkup(o.name)) e.name = 'Remove the tags or script from the name.';
  o.family = FAMILIES.includes(b.family) ? b.family : ''; if (!o.family) e.family = 'Choose a group.';
  o.aliases = clean(b.aliases, 300).trim();
  o.summary = clean(b.summary, 300).trim(); if (o.summary.length < 10) e.summary = 'Write one or two lines on what the role does.';
  o.responsibilities = listOf(b.responsibilities, 15, 220); if (!o.responsibilities.length) e.responsibilities = 'Add at least one responsibility.';
  o.skills = listOf(b.skills, 15, 120);
  o.qualification = clean(b.qualification, 220).trim();
  const y = Number(b.min_years); if (b.min_years === '' || b.min_years == null) o.min_years = 0; else if (!Number.isFinite(y) || y < 0 || y > 40) e.min_years = 'Enter years between 0 and 40.'; else o.min_years = y;
  o.tools = listOf(b.tools, 15, 60);
  o.handover = listOf(b.handover, 12, 160);
  for (const k of ['aliases', 'summary', 'qualification']) if (o[k] && !V.noMarkup(o[k])) e[k] = 'Remove the tags or script.';
  for (const k of ['responsibilities', 'skills', 'tools', 'handover']) if (o[k].some((x) => !V.noMarkup(x))) e[k] = 'Remove the tags or script.';
  return Object.keys(e).length ? { errors: e } : { ok: o };
}
const out = (r) => ({ id: r.id, name: r.name, family: r.family, aliases: r.aliases, summary: r.summary, responsibilities: r.responsibilities, skills: r.skills, qualification: r.qualification, min_years: Number(r.min_years), tools: r.tools, handover: r.handover, active: r.active, used: r.used == null ? undefined : r.used });

const router = express.Router();
const log = (req, a, d) => q('INSERT INTO audit_log (user_email, action, detail) VALUES ($1,$2,$3)', [req.session.user.email, a, d]).catch(() => {});
router.get('/', wrap(async (req, res) => {
  await ensureSeed();
  const rows = (await q('SELECT r.*, (SELECT count(*) FROM exit_case e WHERE e.role_id = r.id)::int AS used FROM it_roles r ORDER BY r.family, r.name')).rows;
  res.json({ roles: rows.map(out), families: FAMILIES });
}));
router.post('/', wrap(async (req, res) => {
  const c = check(req.body || {}); if (c.errors) return bad(res, 'Please fix the fields marked.', 422, { errors: c.errors });
  const o = c.ok;
  if ((await q('SELECT 1 FROM it_roles WHERE lower(name) = lower($1)', [o.name])).rowCount) return bad(res, 'A role with this name already exists.', 422, { errors: { name: 'A role with this name already exists.' } });
  const r = await q('INSERT INTO it_roles (name, family, aliases, summary, responsibilities, skills, qualification, min_years, tools, handover) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id', [o.name, o.family, o.aliases, o.summary, o.responsibilities, o.skills, o.qualification, o.min_years, o.tools, o.handover]);
  await log(req, 'role added', o.name); res.json({ id: r.rows[0].id });
}));
router.put('/:id(\\d+)', wrap(async (req, res) => {
  const c = check(req.body || {}); if (c.errors) return bad(res, 'Please fix the fields marked.', 422, { errors: c.errors });
  const o = c.ok;
  if ((await q('SELECT 1 FROM it_roles WHERE lower(name) = lower($1) AND id <> $2', [o.name, req.params.id])).rowCount) return bad(res, 'A role with this name already exists.', 422, { errors: { name: 'A role with this name already exists.' } });
  const active = req.body.active !== false;
  const r = await q('UPDATE it_roles SET name=$1, family=$2, aliases=$3, summary=$4, responsibilities=$5, skills=$6, qualification=$7, min_years=$8, tools=$9, handover=$10, active=$11, updated_at=now() WHERE id=$12 RETURNING id', [o.name, o.family, o.aliases, o.summary, o.responsibilities, o.skills, o.qualification, o.min_years, o.tools, o.handover, active, req.params.id]);
  if (!r.rowCount) return bad(res, 'Role not found.', 404);
  await log(req, 'role updated', o.name); res.json({ ok: true });
}));
router.post('/:id(\\d+)/duplicate', wrap(async (req, res) => {
  const s = (await q('SELECT * FROM it_roles WHERE id = $1', [req.params.id])).rows[0]; if (!s) return bad(res, 'Role not found.', 404);
  let name = s.name + ' (copy)', n = 2; while ((await q('SELECT 1 FROM it_roles WHERE lower(name) = lower($1)', [name])).rowCount) name = s.name + ' (copy ' + n++ + ')';
  const r = await q('INSERT INTO it_roles (name, family, aliases, summary, responsibilities, skills, qualification, min_years, tools, handover, active) SELECT $1::text, family, \'\', summary, responsibilities, skills, qualification, min_years, tools, handover, true FROM it_roles WHERE id = $2 RETURNING id', [name, s.id]);
  await log(req, 'role duplicated', s.name); res.json({ id: r.rows[0].id });
}));
router.delete('/:id(\\d+)', wrap(async (req, res) => {
  const r = (await q('SELECT name, (SELECT count(*) FROM exit_case e WHERE e.role_id = it_roles.id)::int AS used FROM it_roles WHERE id = $1', [req.params.id])).rows[0];
  if (!r) return bad(res, 'Role not found.', 404);
  if (r.used) return bad(res, r.used + ' employee(s) use this role. Switch them to another role, or mark this role inactive instead.', 409);
  await q('DELETE FROM it_roles WHERE id = $1', [req.params.id]); await log(req, 'role deleted', r.name); res.json({ ok: true });
}));

// Find the role for an employee: the one picked on the case, else a match on the designation or its aliases.
async function forEmployee(emp) {
  await ensureSeed();
  let r = null;
  if (emp.role_id) r = (await q('SELECT * FROM it_roles WHERE id = $1', [emp.role_id])).rows[0];
  if (!r && emp.designation) {
    const d = String(emp.designation).trim().toLowerCase();
    const all = (await q('SELECT * FROM it_roles WHERE active ORDER BY id')).rows;
    r = all.find((x) => x.name.toLowerCase() === d) || all.find((x) => x.aliases.split(',').some((a) => a.trim().toLowerCase() === d)) || null;
  }
  return r ? { ...out(r), picked: !!emp.role_id } : null;
}
module.exports = { router, forEmployee, ensureSeed, SEED, FAMILIES };
