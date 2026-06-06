import 'dotenv/config';
import initDB from '../config/database.js';

const createTables = async () => {
  const db = await initDB();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS rnd_projects (
      id TEXT PRIMARY KEY,
      project_name TEXT NOT NULL,
      drug_name TEXT NOT NULL,
      drug_type TEXT NOT NULL,
      indication TEXT NOT NULL,
      applicant TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      apply_date TEXT NOT NULL,
      budget REAL NOT NULL,
      progress INTEGER NOT NULL DEFAULT 0,
      description TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS patent_checks (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      check_date TEXT NOT NULL,
      similarity_score REAL NOT NULL,
      similarity_report TEXT NOT NULL,
      risk_assessment TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      application_number TEXT,
      document_checklist TEXT NOT NULL,
      completeness_score REAL NOT NULL DEFAULT 0,
      recommended_countries TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS clinical_trials (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      trial_name TEXT NOT NULL,
      phase TEXT NOT NULL,
      start_date TEXT NOT NULL,
      target_enrollment INTEGER NOT NULL,
      current_enrollment INTEGER NOT NULL DEFAULT 0,
      adverse_events TEXT NOT NULL,
      ae_threshold INTEGER NOT NULL DEFAULT 5,
      status TEXT NOT NULL DEFAULT 'planning',
      stage_reports TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS production_batches (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      batch_number TEXT NOT NULL UNIQUE,
      production_date TEXT NOT NULL,
      expiry_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'created',
      is_locked INTEGER NOT NULL DEFAULT 0,
      process_steps TEXT NOT NULL,
      material_usage TEXT NOT NULL,
      operator TEXT NOT NULL,
      line TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS quality_tests (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      batch_id TEXT NOT NULL,
      test_type TEXT NOT NULL,
      test_date TEXT NOT NULL,
      tester TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      test_items TEXT NOT NULL,
      sample_number TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE,
      FOREIGN KEY (batch_id) REFERENCES production_batches(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS deviations (
      id TEXT PRIMARY KEY,
      batch_id TEXT NOT NULL,
      test_id TEXT,
      description TEXT NOT NULL,
      root_cause TEXT,
      corrective_action TEXT,
      preventive_action TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      is_closed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      closed_at TEXT,
      investigator TEXT,
      FOREIGN KEY (batch_id) REFERENCES production_batches(id) ON DELETE CASCADE,
      FOREIGN KEY (test_id) REFERENCES quality_tests(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS change_requests (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      change_type TEXT NOT NULL,
      description TEXT NOT NULL,
      reason TEXT NOT NULL,
      impact_analysis TEXT,
      status TEXT NOT NULL DEFAULT 'draft',
      effective_date TEXT,
      requester TEXT NOT NULL,
      approval_steps TEXT NOT NULL,
      training_required INTEGER NOT NULL DEFAULT 0,
      trained_users TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_releases (
      id TEXT PRIMARY KEY,
      project_id TEXT NOT NULL,
      batch_id TEXT NOT NULL,
      release_date TEXT,
      checklist_result TEXT NOT NULL,
      releaser TEXT,
      certificate_number TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      all_deviations_closed INTEGER NOT NULL DEFAULT 0,
      all_changes_implemented INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (project_id) REFERENCES rnd_projects(id) ON DELETE CASCADE,
      FOREIGN KEY (batch_id) REFERENCES production_batches(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS daily_reports (
      id TEXT PRIMARY KEY,
      report_date TEXT NOT NULL UNIQUE,
      batch_count INTEGER NOT NULL DEFAULT 0,
      pass_rate REAL NOT NULL DEFAULT 0,
      deviation_count INTEGER NOT NULL DEFAULT 0,
      new_deviations INTEGER NOT NULL DEFAULT 0,
      closed_deviations INTEGER NOT NULL DEFAULT 0,
      details TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      recipient TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      related_type TEXT NOT NULL,
      related_id TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      has_attachment INTEGER NOT NULL DEFAULT 0,
      attachment_name TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_rnd_status ON rnd_projects(status);
    CREATE INDEX IF NOT EXISTS idx_batch_status ON production_batches(status);
    CREATE INDEX IF NOT EXISTS idx_deviation_status ON deviations(status);
    CREATE INDEX IF NOT EXISTS idx_notification_recipient ON notifications(recipient);
    CREATE INDEX IF NOT EXISTS idx_notification_is_read ON notifications(is_read);
  `);

  console.log('✅ 数据库表创建成功');
  await db.close();
};

createTables().catch(console.error);

export default createTables;
