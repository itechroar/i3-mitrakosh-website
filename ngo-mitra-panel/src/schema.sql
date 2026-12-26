CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('admin','editor')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login TIMESTAMPTZ
);
CREATE TABLE IF NOT EXISTS roles (
  key TEXT PRIMARY KEY CHECK (key ~ '^[a-z0-9-]{2,40}$'),
  label TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  perms TEXT[] NOT NULL DEFAULT '{}',
  system BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS text_overrides (
  page TEXT NOT NULL,
  original TEXT NOT NULL,
  replacement TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (page, original)
);
CREATE TABLE IF NOT EXISTS global_values (
  original TEXT PRIMARY KEY,
  replacement TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS page_meta (page TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS hidden_sections (page TEXT NOT NULL, heading TEXT NOT NULL, PRIMARY KEY (page, heading));
CREATE TABLE IF NOT EXISTS custom_sections (
  id SERIAL PRIMARY KEY,
  page TEXT NOT NULL,
  after_heading TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL CHECK (kind IN ('text','cards','rows','faq')),
  heading TEXT NOT NULL,
  intro TEXT NOT NULL DEFAULT '',
  items JSONB NOT NULL DEFAULT '[]',
  position INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS custom_sections_page_idx ON custom_sections (page);
CREATE TABLE IF NOT EXISTS submissions (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  fields JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','done','spam')),
  notes TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submissions_status_idx ON submissions (status, created_at DESC);
CREATE TABLE IF NOT EXISTS media (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL UNIQUE,
  original TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INT NOT NULL,
  uploaded_by INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS audit_log (
  id BIGSERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  user_email TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL,
  detail TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS custom_pages (
  slug TEXT PRIMARY KEY CHECK (slug ~ '^[a-z0-9-]{2,60}$'),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  in_footer BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS section_order (page TEXT PRIMARY KEY, headings JSONB NOT NULL DEFAULT '[]');
CREATE TABLE IF NOT EXISTS exit_case (
  id INT PRIMARY KEY CHECK (id = 1),
  employee_name TEXT NOT NULL DEFAULT '',
  employee_id TEXT NOT NULL DEFAULT '',
  designation TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  joining_date DATE,
  resignation_date DATE,
  last_working_day DATE,
  notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS exit_docs (
  doc_key TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'not_started',
  received_on DATE,
  reference TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  checks JSONB NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT NOT NULL DEFAULT ''
);
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS reg JSONB NOT NULL DEFAULT '{}';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS reg_no TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS reg_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ;
CREATE SEQUENCE IF NOT EXISTS exit_reg_seq;
CREATE TABLE IF NOT EXISTS exit_clearance (
  item_key TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending',
  cleared_on DATE,
  remarks TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT NOT NULL DEFAULT ''
);
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS app_no TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS id_no TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS login_no TEXT NOT NULL DEFAULT '';
CREATE SEQUENCE IF NOT EXISTS exit_app_seq;
CREATE SEQUENCE IF NOT EXISTS exit_id_seq START 1001;

CREATE TABLE IF NOT EXISTS emp_file (
  item_key TEXT PRIMARY KEY,
  status TEXT NOT NULL DEFAULT 'pending',
  ready_on DATE,
  taken_on DATE,
  reference TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  file_name TEXT NOT NULL DEFAULT '',
  stored_name TEXT NOT NULL DEFAULT '',
  mime TEXT NOT NULL DEFAULT '',
  size INTEGER NOT NULL DEFAULT 0,
  sent_to TEXT NOT NULL DEFAULT '',
  sent_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT NOT NULL DEFAULT ''
);

-- several employees: every exit table is keyed by employee
ALTER TABLE exit_case DROP CONSTRAINT IF EXISTS exit_case_id_check;
ALTER TABLE exit_docs ADD COLUMN IF NOT EXISTS emp_id INT NOT NULL DEFAULT 1;
ALTER TABLE exit_clearance ADD COLUMN IF NOT EXISTS emp_id INT NOT NULL DEFAULT 1;
ALTER TABLE emp_file ADD COLUMN IF NOT EXISTS emp_id INT NOT NULL DEFAULT 1;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'exit_docs'::regclass AND contype = 'p' AND array_length(conkey, 1) = 2) THEN
    ALTER TABLE exit_docs DROP CONSTRAINT exit_docs_pkey; ALTER TABLE exit_docs ADD PRIMARY KEY (emp_id, doc_key);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'exit_clearance'::regclass AND contype = 'p' AND array_length(conkey, 1) = 2) THEN
    ALTER TABLE exit_clearance DROP CONSTRAINT exit_clearance_pkey; ALTER TABLE exit_clearance ADD PRIMARY KEY (emp_id, item_key);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'emp_file'::regclass AND contype = 'p' AND array_length(conkey, 1) = 2) THEN
    ALTER TABLE emp_file DROP CONSTRAINT emp_file_pkey; ALTER TABLE emp_file ADD PRIMARY KEY (emp_id, item_key);
  END IF;
END $$;

-- employee portal: registration link, sign-in and access state
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS invite_token TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS invite_expires TIMESTAMPTZ;
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS invite_used_at TIMESTAMPTZ;
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS account_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS pw_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS registered_via TEXT NOT NULL DEFAULT 'admin';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS last_portal_login TIMESTAMPTZ;
CREATE UNIQUE INDEX IF NOT EXISTS exit_case_invite_token_idx ON exit_case (invite_token) WHERE invite_token <> '';
CREATE UNIQUE INDEX IF NOT EXISTS exit_case_id_no_idx ON exit_case (lower(id_no)) WHERE id_no <> '';
CREATE SEQUENCE IF NOT EXISTS exit_emp_seq;

-- ---- departments, staff accounts, document requests and uploads
CREATE TABLE IF NOT EXISTS departments (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  doc_keys TEXT[] NOT NULL DEFAULT '{}',
  clr_owners TEXT[] NOT NULL DEFAULT '{}',
  signup_open BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS staff (
  id SERIAL PRIMARY KEY,
  dept_id INT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  pw_hash TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('head','approver','member','viewer')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','invited','active','suspended')),
  invite_token TEXT NOT NULL DEFAULT '',
  invite_expires TIMESTAMPTZ,
  registered_via TEXT NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_email_uq ON staff (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS staff_invite_uq ON staff (invite_token) WHERE invite_token <> '';
CREATE TABLE IF NOT EXISTS doc_requests (
  id SERIAL PRIMARY KEY,
  emp_id INT NOT NULL,
  doc_key TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'in_review' CHECK (status IN ('in_review','rejected','awaiting_admin','released','cancelled')),
  admin_note TEXT NOT NULL DEFAULT '',
  decided_by TEXT NOT NULL DEFAULT '',
  decided_at TIMESTAMPTZ,
  created_by TEXT NOT NULL DEFAULT 'employee',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS doc_requests_emp ON doc_requests (emp_id);
CREATE TABLE IF NOT EXISTS request_approvals (
  id SERIAL PRIMARY KEY,
  request_id INT NOT NULL REFERENCES doc_requests(id) ON DELETE CASCADE,
  dept_id INT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  note TEXT NOT NULL DEFAULT '',
  decided_by TEXT NOT NULL DEFAULT '',
  decided_at TIMESTAMPTZ,
  UNIQUE (request_id, dept_id)
);
CREATE TABLE IF NOT EXISTS uploads (
  id SERIAL PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('request','dept')),
  ref_id INT NOT NULL,
  by_kind TEXT NOT NULL DEFAULT 'admin',
  by_name TEXT NOT NULL DEFAULT '',
  file_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  mime TEXT NOT NULL,
  size INT NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS uploads_ref ON uploads (scope, ref_id);

ALTER TABLE doc_requests ADD COLUMN IF NOT EXISTS data jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE departments ADD COLUMN IF NOT EXISTS required boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS notifications (
  id serial PRIMARY KEY,
  aud text NOT NULL CHECK (aud IN ('admin','staff','emp')),
  aud_id int NOT NULL DEFAULT 0,
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text NOT NULL DEFAULT '',
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notifications_aud_idx ON notifications (aud, aud_id, is_read, created_at DESC);

-- ---- ID cards: photo and signature on the registration, and the card itself
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS photo_file TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS photo_mime TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS photo_meta JSONB NOT NULL DEFAULT '{}';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS signature_file TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS signature_mime TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS signature_meta JSONB NOT NULL DEFAULT '{}';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS login_fails INT NOT NULL DEFAULT 0;
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ;
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS pw_changed_at TIMESTAMPTZ;
CREATE SEQUENCE IF NOT EXISTS idcard_seq START 1001;
CREATE TABLE IF NOT EXISTS id_cards (
  id SERIAL PRIMARY KEY,
  emp_id INT NOT NULL UNIQUE REFERENCES exit_case(id) ON DELETE CASCADE,
  template TEXT NOT NULL DEFAULT 'corporate',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','returned','revoked')),
  card_no TEXT NOT NULL UNIQUE,
  verify_code TEXT NOT NULL UNIQUE,
  data JSONB NOT NULL DEFAULT '{}',
  issued_on DATE,
  valid_until DATE,
  note TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  approved_by TEXT NOT NULL DEFAULT '',
  approved_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS id_cards_status_idx ON id_cards (status);
INSERT INTO settings (key, value) VALUES ('idcard_template', 'corporate') ON CONFLICT (key) DO NOTHING;

-- ---- notice period and dashboard access window
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS notice_issued_on DATE;
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS notice_days INT;
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS notice_by TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS notice_note TEXT NOT NULL DEFAULT '';
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS access_until DATE;
INSERT INTO settings (key, value) VALUES ('portal_grace_days', '0') ON CONFLICT (key) DO NOTHING;

-- ---- last working day extension requests (HR asks, the administrator decides)
CREATE TABLE IF NOT EXISTS notice_requests (
  id SERIAL PRIMARY KEY,
  emp_id INT NOT NULL REFERENCES exit_case(id) ON DELETE CASCADE,
  requested_by TEXT NOT NULL,
  requested_kind TEXT NOT NULL DEFAULT 'staff',
  old_date DATE,
  new_date DATE NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  decided_by TEXT NOT NULL DEFAULT '',
  decided_at TIMESTAMPTZ,
  decision_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS notice_requests_emp_idx ON notice_requests (emp_id, status);

-- ---- offer letters: prepared by HR or the administrator, approved, sent to the candidate, edited any number of times
CREATE SEQUENCE IF NOT EXISTS offer_seq START 1001;
CREATE TABLE IF NOT EXISTS offers (
  id SERIAL PRIMARY KEY,
  ref_no TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','pending','approved','sent','accepted','declined','withdrawn')),
  template TEXT NOT NULL DEFAULT 'classic',
  version INT NOT NULL DEFAULT 1,
  data JSONB NOT NULL DEFAULT '{}',
  candidate_name TEXT NOT NULL DEFAULT '',
  candidate_email TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL DEFAULT '',
  token TEXT NOT NULL UNIQUE,
  valid_until DATE,
  note TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL DEFAULT '',
  approved_by TEXT NOT NULL DEFAULT '',
  approved_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  sent_to TEXT NOT NULL DEFAULT '',
  sent_version INT,
  responded_at TIMESTAMPTZ,
  response_name TEXT NOT NULL DEFAULT '',
  response_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS offers_status_idx ON offers (status, updated_at DESC);
CREATE TABLE IF NOT EXISTS offer_versions (
  id SERIAL PRIMARY KEY,
  offer_id INT NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  version INT NOT NULL,
  template TEXT NOT NULL,
  data JSONB NOT NULL,
  saved_by TEXT NOT NULL DEFAULT '',
  change_note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (offer_id, version)
);

-- IT job roles used to word exit and employment letters
CREATE TABLE IF NOT EXISTS it_roles (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  family TEXT NOT NULL DEFAULT '',
  aliases TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  responsibilities TEXT[] NOT NULL DEFAULT '{}',
  skills TEXT[] NOT NULL DEFAULT '{}',
  qualification TEXT NOT NULL DEFAULT '',
  min_years NUMERIC NOT NULL DEFAULT 0,
  tools TEXT[] NOT NULL DEFAULT '{}',
  handover TEXT[] NOT NULL DEFAULT '{}',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS it_roles_name_uq ON it_roles (lower(name));
ALTER TABLE exit_case ADD COLUMN IF NOT EXISTS role_id INT REFERENCES it_roles(id) ON DELETE SET NULL;
