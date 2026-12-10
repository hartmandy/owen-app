// Full schema used for fresh installs (see DatabaseService.createTables)
export const CREATE_TABLES_SQL = `
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        apple_user_id TEXT UNIQUE,
        language_preference TEXT DEFAULT 'en',
        legacy_access INTEGER DEFAULT 0,
        legacy_access_granted_at TEXT,
        linked_subscription_code_id TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS pets (
        id TEXT PRIMARY KEY NOT NULL,
        user_id TEXT NOT NULL,
        name TEXT NOT NULL,
        species TEXT NOT NULL,
        custom_species TEXT,
        breed TEXT,
        date_of_birth DATE,
        gender TEXT,
        weight REAL,
        weight_unit TEXT DEFAULT 'lbs',
        color TEXT,
        markings TEXT,
        microchip_number TEXT,
        photo_uri TEXT,
        emergency_contact_name TEXT,
        emergency_contact_phone TEXT,
        emergency_contact_relation TEXT,
        veterinarian_name TEXT,
        veterinarian_phone TEXT,
        veterinarian_address TEXT,
        insurance_name TEXT,
        insurance_number TEXT,
        insurance_policy_number TEXT,
        allergies TEXT,
        medications TEXT,
        special_needs TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS vet_appointments (
        id TEXT PRIMARY KEY NOT NULL,
        pet_id TEXT NOT NULL,
        vet_clinic_name TEXT NOT NULL,
        vet_name TEXT,
        appointment_date DATETIME NOT NULL,
        reason TEXT NOT NULL,
        notes TEXT,
        reminder_time DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pet_id) REFERENCES pets (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS medications (
        id TEXT PRIMARY KEY NOT NULL,
        pet_id TEXT NOT NULL,
        name TEXT NOT NULL,
        dosage TEXT NOT NULL,
        frequency TEXT NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE,
        prescribed_by TEXT,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pet_id) REFERENCES pets (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS reminders (
        id TEXT PRIMARY KEY NOT NULL,
        pet_id TEXT NOT NULL,
        pet_ids TEXT,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        due_date DATETIME NOT NULL,
        reminder_time DATETIME,
        is_completed INTEGER DEFAULT 0,
        is_recurring INTEGER DEFAULT 0,
        recurring_interval TEXT,
        custom_interval_days INTEGER,
        notification_id TEXT,
        completed_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pet_id) REFERENCES pets (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS reminder_history (
        id TEXT PRIMARY KEY NOT NULL,
        reminder_id TEXT NOT NULL,
        action TEXT NOT NULL,
        action_date DATETIME NOT NULL,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (reminder_id) REFERENCES reminders (id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS vet_records (
        id TEXT PRIMARY KEY NOT NULL,
        pet_id TEXT NOT NULL,
        appointment_id TEXT,
        category TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        record_date DATE NOT NULL,
        file_name TEXT,
        original_name TEXT,
        file_type TEXT,
        file_size INTEGER,
        file_path TEXT,
        thumbnail_path TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (pet_id) REFERENCES pets (id) ON DELETE CASCADE,
        FOREIGN KEY (appointment_id) REFERENCES vet_appointments (id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS vet_documents (
        id TEXT PRIMARY KEY NOT NULL,
        record_id TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_type TEXT NOT NULL,
        file_size INTEGER,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (record_id) REFERENCES vet_records(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS subscription_codes (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        owner_user_id TEXT NOT NULL,
        redeemed_by_user_id TEXT,
        created_at TEXT NOT NULL,
        redeemed_at TEXT,
        revoked_at TEXT,
        FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (redeemed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
      );

      CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
      AFTER UPDATE ON users
      FOR EACH ROW
      BEGIN
        UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS update_pets_timestamp 
      AFTER UPDATE ON pets
      FOR EACH ROW
      BEGIN
        UPDATE pets SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS update_vet_appointments_timestamp 
      AFTER UPDATE ON vet_appointments
      FOR EACH ROW
      BEGIN
        UPDATE vet_appointments SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS update_medications_timestamp 
      AFTER UPDATE ON medications
      FOR EACH ROW
      BEGIN
        UPDATE medications SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS update_reminders_timestamp 
      AFTER UPDATE ON reminders
      FOR EACH ROW
      BEGIN
        UPDATE reminders SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS update_vet_records_timestamp 
      AFTER UPDATE ON vet_records
      FOR EACH ROW
      BEGIN
        UPDATE vet_records SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;

      CREATE TRIGGER IF NOT EXISTS update_reminder_history_timestamp 
      AFTER UPDATE ON reminder_history
      FOR EACH ROW
      BEGIN
        UPDATE reminder_history SET created_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
      END;
    `;
