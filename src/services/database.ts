import * as SQLite from "expo-sqlite";

const DATABASE_NAME = "pawprofile.db";
// IMPORTANT: Only increment this version when you add NEW migration logic
// Do NOT increment just to force a schema reset - that will delete user data!
const DATABASE_VERSION = 15;

export class DatabaseService {
  private static instance: DatabaseService;
  private db: SQLite.SQLiteDatabase | null = null;

  private constructor() {}

  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async init(): Promise<void> {
    if (this.db) return;

    this.db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    await this.migrateDatabase();

    // CRITICAL: Emergency fix for legacy_access columns - must run after migrations
    await this.ensureLegacyAccessColumns();
  }

  private async ensureLegacyAccessColumns(): Promise<void> {
    if (!this.db) return;

    try {
      const usersTableInfo = await this.db.getAllAsync(
        `PRAGMA table_info(users)`
      );
      const legacyAccessExists = usersTableInfo.some(
        (col: any) => col.name === "legacy_access"
      );
      const linkedCodeIdExists = usersTableInfo.some(
        (col: any) => col.name === "linked_subscription_code_id"
      );

      if (!legacyAccessExists) {
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN legacy_access INTEGER DEFAULT 0"
        );
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN legacy_access_granted_at TEXT"
        );
      }

      if (!linkedCodeIdExists) {
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN linked_subscription_code_id TEXT"
        );
      }
    } catch (error) {
      console.error(
        "❌ CRITICAL ERROR: Failed to ensure legacy_access columns:",
        error
      );
    }
  }

  private async migrateDatabase(): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    // Get current database version
    let currentVersion = 0;
    try {
      const result = await this.db.getFirstAsync<{ version: number }>(
        "PRAGMA user_version"
      );
      currentVersion = result?.version || 0;
    } catch {
      console.log("Creating new database...");
    }

    if (currentVersion === 0) {
      // Fresh install - create tables
      await this.createTables();
      await this.db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);

      // Verify version was set
      const newVersion = await this.db.getFirstAsync<{ user_version: number }>(
        "PRAGMA user_version"
      );

      // Check if language_preference column exists (in case of partial migration)
      try {
        const userTableInfo = await this.db.getAllAsync(
          `PRAGMA table_info(users)`
        );
        const hasLanguagePreference = userTableInfo.some(
          (col: any) => col.name === "language_preference"
        );
        if (!hasLanguagePreference) {
          await this.db.execAsync(
            "ALTER TABLE users ADD COLUMN language_preference TEXT DEFAULT 'en'"
          );
        }
      } catch (error) {
        console.log("Error checking/adding language_preference column:", error);
      }
    } else if (currentVersion < DATABASE_VERSION) {
      // Run migrations for older versions
      await this.runMigrations(currentVersion);
      await this.db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
    } else {
      // Database is at current version - no action needed
    }
  }

  private async runMigrations(fromVersion: number): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    // Migration from version 1 to 2: Add new pet fields
    if (fromVersion < 2) {
      try {
        const newColumns = [
          'ALTER TABLE pets ADD COLUMN weight_unit TEXT DEFAULT "lbs"',
          "ALTER TABLE pets ADD COLUMN color TEXT",
          "ALTER TABLE pets ADD COLUMN markings TEXT",
          "ALTER TABLE pets ADD COLUMN emergency_contact_name TEXT",
          "ALTER TABLE pets ADD COLUMN emergency_contact_phone TEXT",
          "ALTER TABLE pets ADD COLUMN emergency_contact_relation TEXT",
          "ALTER TABLE pets ADD COLUMN veterinarian_name TEXT",
          "ALTER TABLE pets ADD COLUMN veterinarian_phone TEXT",
          "ALTER TABLE pets ADD COLUMN veterinarian_address TEXT",
          "ALTER TABLE pets ADD COLUMN allergies TEXT",
          "ALTER TABLE pets ADD COLUMN medications TEXT",
          "ALTER TABLE pets ADD COLUMN special_needs TEXT",
          "ALTER TABLE pets ADD COLUMN notes TEXT",
        ];

        for (const sql of newColumns) {
          try {
            await this.db.execAsync(sql);
          } catch {}
        }
      } catch (error) {
        console.log("Migration error:", error);
      }
    }

    // Migration from version 2 to 3: Add veterinary documents support
    if (fromVersion < 3) {
      try {
        // Update vet_records table
        await this.db.execAsync(
          "ALTER TABLE vet_records RENAME COLUMN type TO category"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records DROP COLUMN document_uri"
        );

        // Create vet_documents table
        await this.db.execAsync(`
          CREATE TABLE IF NOT EXISTS vet_documents (
            id TEXT PRIMARY KEY NOT NULL,
            vet_record_id TEXT NOT NULL,
            file_name TEXT NOT NULL,
            original_name TEXT NOT NULL,
            file_type TEXT NOT NULL,
            file_size INTEGER NOT NULL,
            file_path TEXT NOT NULL,
            thumbnail_path TEXT,
            upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (vet_record_id) REFERENCES vet_records (id) ON DELETE CASCADE
          )
        `);
      } catch (error) {
        console.log("Migration error to v3 (may need manual reset):", error);
      }
    }

    // Migration from version 3 to 4: Ensure all pet columns exist
    if (fromVersion < 4) {
      try {
        // Get current table info
        const tableInfo = await this.db.getAllAsync(`PRAGMA table_info(pets)`);
        const existingColumns = tableInfo.map((col: any) => col.name);

        // List of required columns with their definitions
        const requiredColumns = [
          { name: "weight_unit", definition: 'TEXT DEFAULT "lbs"' },
          { name: "color", definition: "TEXT" },
          { name: "markings", definition: "TEXT" },
          { name: "emergency_contact_name", definition: "TEXT" },
          { name: "emergency_contact_phone", definition: "TEXT" },
          { name: "emergency_contact_relation", definition: "TEXT" },
          { name: "veterinarian_name", definition: "TEXT" },
          { name: "veterinarian_phone", definition: "TEXT" },
          { name: "veterinarian_address", definition: "TEXT" },
          { name: "allergies", definition: "TEXT" },
          { name: "medications", definition: "TEXT" },
          { name: "special_needs", definition: "TEXT" },
          { name: "notes", definition: "TEXT" },
        ];

        // Add missing columns
        for (const column of requiredColumns) {
          if (!existingColumns.includes(column.name)) {
            await this.db.execAsync(
              `ALTER TABLE pets ADD COLUMN ${column.name} ${column.definition}`
            );
          }
        }
      } catch (error) {
        await this.dropAllTables();
        await this.createTables();
      }
    }

    // Migration from version 4 to 5: Skip destructive migration
    if (fromVersion < 5) {
      console.log("Skipping migration to version 5 - no changes needed");
    }

    // Migration from version 5 to 6: Add multiple pets support to reminders
    if (fromVersion < 6) {
      try {
        await this.db.execAsync(
          "ALTER TABLE reminders ADD COLUMN pet_ids TEXT"
        );
      } catch (error) {
        console.log("Migration error to v6:", error);
      }
    }

    // Migration from version 6 to 7: Update vet records structure
    if (fromVersion < 7) {
      console.log(
        "Migrating database to version 7 - updating vet records structure..."
      );
      try {
        // Drop old vet_documents table and recreate with new structure
        await this.db.execAsync("DROP TABLE IF EXISTS vet_documents");

        // Create new vet_documents table linked to vet_records
        await this.db.execAsync(`
          CREATE TABLE IF NOT EXISTS vet_documents (
            id TEXT PRIMARY KEY NOT NULL,
            record_id TEXT NOT NULL,
            file_path TEXT NOT NULL,
            file_type TEXT NOT NULL,
            file_size INTEGER,
            uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (record_id) REFERENCES vet_records(id)
          )
        `);

        // Add title column to vet_records if it doesn't exist
        const tableInfo = await this.db.getAllAsync(
          "PRAGMA table_info(vet_records)"
        );
        const titleExists = tableInfo.some((col: any) => col.name === "title");
        if (!titleExists) {
          await this.db.execAsync(
            "ALTER TABLE vet_records ADD COLUMN title TEXT"
          );
        }
      } catch (error) {
        console.log("Migration error to v7:", error);
        throw error;
      }
    }

    // Migration from version 7 to 8: Add apple_user_id for stable Apple Sign In
    if (fromVersion < 8) {
      console.log(
        "Migrating database to version 8 - adding apple_user_id column..."
      );
      try {
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN apple_user_id TEXT UNIQUE"
        );
        console.log("Database migration to version 8 completed");
      } catch (error) {
        console.log("Migration error to v8:", error);
      }
    }

    // Migration from version 8 to 9: Add custom_species for "other" species option
    if (fromVersion < 9) {
      console.log(
        "Migrating database to version 9 - adding custom_species column..."
      );
      try {
        await this.db.execAsync(
          "ALTER TABLE pets ADD COLUMN custom_species TEXT"
        );
        console.log("Database migration to version 9 completed");
      } catch (error) {
        console.log("Migration error to v9:", error);
      }
    }

    // Migration from version 9 to 10: Add pet insurance columns
    if (fromVersion < 10) {
      console.log(
        "Migrating database to version 10 - adding pet insurance columns..."
      );
      try {
        await this.db.execAsync(
          "ALTER TABLE pets ADD COLUMN insurance_name TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE pets ADD COLUMN insurance_number TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE pets ADD COLUMN insurance_policy_number TEXT"
        );
        console.log("Database migration to version 10 completed");
      } catch (error) {
        console.log("Migration error to v10:", error);
      }
    }

    // Migration from version 10 to 11: Add file columns to vet_records
    if (fromVersion < 11) {
      console.log(
        "Migrating database to version 11 - adding file columns to vet_records..."
      );
      try {
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_name TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN original_name TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_type TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_size INTEGER"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_path TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN thumbnail_path TEXT"
        );
        console.log("Database migration to version 11 completed");
      } catch (error) {
        console.log("Migration error to v11:", error);
      }
    }

    // Migration from version 11 to 12: Remove snoozed_until column from reminders
    if (fromVersion < 12) {
      console.log(
        "Migrating database to version 12 - removing snoozed_until column from reminders..."
      );
      try {
        // SQLite doesn't support DROP COLUMN, so we need to recreate the table
        // Create new table without snoozed_until
        await this.db.execAsync(`
          CREATE TABLE reminders_new (
            id TEXT PRIMARY KEY NOT NULL,
            pet_id TEXT NOT NULL,
            pet_ids TEXT,
            type TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            due_date DATETIME NOT NULL,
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
        `);

        // Copy data from old table to new table (excluding snoozed_until)
        await this.db.execAsync(`
          INSERT INTO reminders_new (
            id, pet_id, pet_ids, type, title, description, due_date, 
            is_completed, is_recurring, recurring_interval, custom_interval_days,
            notification_id, completed_at, created_at, updated_at
          )
          SELECT 
            id, pet_id, pet_ids, type, title, description, due_date,
            is_completed, is_recurring, recurring_interval, custom_interval_days,
            notification_id, completed_at, created_at, updated_at
          FROM reminders;
        `);

        // Drop old table and rename new table
        await this.db.execAsync("DROP TABLE reminders;");
        await this.db.execAsync(
          "ALTER TABLE reminders_new RENAME TO reminders;"
        );

        console.log("Database migration to version 12 completed");
      } catch (error) {
        console.log("Migration error to v12:", error);
      }
    }

    // Migration from version 12 to 13: Add reminder_time column for notification scheduling
    if (fromVersion < 13) {
      console.log(
        "Migrating database to version 13 - adding reminder_time column..."
      );
      try {
        await this.db.execAsync(
          "ALTER TABLE reminders ADD COLUMN reminder_time DATETIME"
        );
        console.log("Database migration to version 13 completed");
      } catch (error) {
        console.log("Migration error to v13:", error);
      }
    }

    // Migration from version 13 to 14: Add language_preference column to users table
    if (fromVersion < 14) {
      console.log(
        "Migrating database to version 14 - adding language_preference column..."
      );
      try {
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN language_preference TEXT DEFAULT 'en'"
        );
        console.log("Database migration to version 14 completed");
      } catch (error) {
        console.log("Migration error to v14:", error);
      }
    }

    // Migration from version 14 to 15: Add subscription sharing tables and columns
    if (fromVersion < 15) {
      console.log(
        "Migrating database to version 15 - adding subscription sharing support..."
      );
      try {
        // Create subscription_codes table
        await this.db.execAsync(`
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
        `);

        // Add new columns to users table
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN legacy_access INTEGER DEFAULT 0"
        );
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN legacy_access_granted_at TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN linked_subscription_code_id TEXT"
        );

        // Grandfather all existing users (created before migration)
        await this.db.execAsync(`
          UPDATE users
          SET legacy_access = 1,
              legacy_access_granted_at = datetime('now')
          WHERE created_at < datetime('now')
        `);

        const grandfatheredCount = await this.db.getFirstAsync<{
          count: number;
        }>("SELECT COUNT(*) as count FROM users WHERE legacy_access = 1");
        console.log(
          `Grandfathered ${grandfatheredCount?.count || 0} existing users`
        );
        console.log("Database migration to version 15 completed");
      } catch (error) {
        console.log("Migration error to v15:", error);
      }
    }

    // Emergency fix: Ensure legacy_access columns exist in users table
    try {
      const usersTableInfo = await this.db.getAllAsync(
        `PRAGMA table_info(users)`
      );
      const legacyAccessExists = usersTableInfo.some(
        (col: any) => col.name === "legacy_access"
      );
      const linkedCodeIdExists = usersTableInfo.some(
        (col: any) => col.name === "linked_subscription_code_id"
      );

      if (!legacyAccessExists) {
        console.log("Adding missing legacy_access columns to users table...");
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN legacy_access INTEGER DEFAULT 0"
        );
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN legacy_access_granted_at TEXT"
        );
        console.log("legacy_access columns added successfully");
      }

      if (!linkedCodeIdExists) {
        console.log(
          "Adding missing linked_subscription_code_id column to users table..."
        );
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN linked_subscription_code_id TEXT"
        );
        console.log("linked_subscription_code_id column added successfully");
      }
    } catch (error) {
      console.log(
        "Error checking/adding subscription columns to users table:",
        error
      );
    }

    // Emergency fix: Ensure weight_unit column exists
    try {
      const tableInfo = await this.db.getAllAsync(`PRAGMA table_info(pets)`);
      const weightUnitExists = tableInfo.some(
        (col: any) => col.name === "weight_unit"
      );
      if (!weightUnitExists) {
        console.log("Adding missing weight_unit column...");
        await this.db.execAsync(
          'ALTER TABLE pets ADD COLUMN weight_unit TEXT DEFAULT "lbs"'
        );
        console.log("weight_unit column added successfully");
      }
    } catch (error) {
      console.log("Error checking/adding weight_unit column:", error);
    }

    // Emergency fix: Ensure vet_records has file columns
    try {
      const vetRecordsInfo = await this.db.getAllAsync(
        `PRAGMA table_info(vet_records)`
      );
      const fileNameExists = vetRecordsInfo.some(
        (col: any) => col.name === "file_name"
      );
      if (!fileNameExists) {
        console.log("Adding missing file columns to vet_records...");
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_name TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN original_name TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_type TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_size INTEGER"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN file_path TEXT"
        );
        await this.db.execAsync(
          "ALTER TABLE vet_records ADD COLUMN thumbnail_path TEXT"
        );
        console.log("File columns added to vet_records successfully");
      }
    } catch (error) {
      console.log("Error checking/adding file columns to vet_records:", error);
    }

    // Final safety check: Ensure language_preference column exists
    try {
      const usersTableInfo = await this.db.getAllAsync(
        `PRAGMA table_info(users)`
      );
      const hasLanguagePreference = usersTableInfo.some(
        (col: any) => col.name === "language_preference"
      );
      if (!hasLanguagePreference) {
        console.log(
          "Final check: Adding missing language_preference column..."
        );
        await this.db.execAsync(
          "ALTER TABLE users ADD COLUMN language_preference TEXT DEFAULT 'en'"
        );
        console.log("language_preference column added successfully");
      }
    } catch (error) {
      console.log("Error in final language_preference check:", error);
    }
  }

  private async dropAllTables(): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    const tables = [
      "subscription_codes",
      "vet_documents",
      "reminder_history",
      "vet_records",
      "reminders",
      "medications",
      "vet_appointments",
      "pets",
      "users",
    ];

    for (const table of tables) {
      try {
        await this.db.execAsync(`DROP TABLE IF EXISTS ${table}`);
        console.log(`Dropped table: ${table}`);
      } catch (error) {
        console.log(`Failed to drop table ${table}:`, error);
      }
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    await this.db.execAsync(`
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
    `);
  }

  getDatabase(): SQLite.SQLiteDatabase {
    if (!this.db) {
      console.error(
        "Database access attempted before initialization. Make sure to wait for app initialization to complete."
      );
      throw new Error("Database not initialized. Call init() first.");
    }
    return this.db;
  }

  async closeDatabase(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }
  }

  // Development method to reset database
  async resetDatabase(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
    }

    // Delete the database file
    try {
      await SQLite.deleteDatabaseAsync(DATABASE_NAME);
      console.log("Database file deleted successfully");
    } catch (error) {
      console.log("Database deletion error (might not exist):", error);
    }

    // Reinitialize
    console.log("Reinitializing database with fresh schema...");
    await this.init();
  }

  // Immediate fix method - forces tables to be recreated right now
  async forceSchemaUpdate(): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    console.log("Forcing immediate schema update...");
    await this.dropAllTables();
    await this.createTables();
    await this.db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
    console.log("Schema update complete");
  }

  // Method to get current table structure for debugging
  async debugTableStructure(): Promise<void> {
    if (!this.db) throw new Error("Database not initialized");

    try {
      // Show pets table structure
      const petsTableInfo = await this.db.getAllAsync(
        `PRAGMA table_info(pets)`
      );
      console.log("Current pets table structure:");
      petsTableInfo.forEach((col: any) => {
        console.log(
          `  - ${col.name}: ${col.type} ${col.notnull ? "NOT NULL" : ""} ${
            col.dflt_value ? `DEFAULT ${col.dflt_value}` : ""
          }`
        );
      });

      // Show reminders table structure
      const remindersTableInfo = await this.db.getAllAsync(
        `PRAGMA table_info(reminders)`
      );
      console.log("Current reminders table structure:");
      remindersTableInfo.forEach((col: any) => {
        console.log(
          `  - ${col.name}: ${col.type} ${col.notnull ? "NOT NULL" : ""} ${
            col.dflt_value ? `DEFAULT ${col.dflt_value}` : ""
          }`
        );
      });

      // Show database version
      const versionInfo = await this.db.getFirstAsync<{ version: number }>(
        "PRAGMA user_version"
      );
      console.log(`Database version: ${versionInfo?.version || 0}`);
    } catch (error) {
      console.log("Error getting table structure:", error);
    }
  }
}

export const database = DatabaseService.getInstance();
