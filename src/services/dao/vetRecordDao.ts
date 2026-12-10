import { database } from '../database';
import { VetRecord } from '../../types';

export class VetRecordDao {
  async createVetRecord(record: Omit<VetRecord, 'createdAt' | 'updatedAt'>): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      `INSERT INTO vet_records (
        id, pet_id, appointment_id, category, title, description, record_date,
        file_name, original_name, file_type, file_size, file_path, thumbnail_path
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.petId,
        record.appointmentId || null,
        record.category,
        record.title,
        record.description || null,
        record.recordDate.toISOString(),
        record.fileName || null,
        record.originalName || null,
        record.fileType || null,
        record.fileSize || null,
        record.filePath || null,
        record.thumbnailPath || null,
      ]
    );
  }

  async getVetRecord(id: string, userId?: string): Promise<VetRecord | null> {
    const db = database.getDatabase();
    let query = 'SELECT vr.* FROM vet_records vr';
    let params = [id];
    
    if (userId) {
      // Join with pets to ensure the record belongs to a pet owned by the user
      query += ' INNER JOIN pets p ON vr.pet_id = p.id WHERE vr.id = ? AND p.user_id = ?';
      params.push(userId);
    } else {
      query += ' WHERE vr.id = ?';
    }
    
    const result = await db.getFirstAsync<any>(query, params);
    
    if (!result) return null;
    
    return this.mapToVetRecord(result);
  }
  
  // Safe method that always validates ownership
  async getVetRecordForUser(id: string, userId: string): Promise<VetRecord | null> {
    return this.getVetRecord(id, userId);
  }
  
  // Validate if a vet record belongs to a user (through pet ownership)
  async validateVetRecordOwnership(recordId: string, userId: string): Promise<boolean> {
    const record = await this.getVetRecord(recordId, userId);
    return record !== null;
  }

  async getVetRecordsByPetId(petId: string): Promise<VetRecord[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>(
      'SELECT * FROM vet_records WHERE pet_id = ? ORDER BY record_date DESC',
      [petId]
    );
    
    return results.map(this.mapToVetRecord);
  }

  async getVetRecordsByCategory(petId: string, category: VetRecord['category']): Promise<VetRecord[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>(
      'SELECT * FROM vet_records WHERE pet_id = ? AND category = ? ORDER BY record_date DESC',
      [petId, category]
    );
    
    return results.map(this.mapToVetRecord);
  }

  async searchVetRecords(petId: string, searchTerm: string): Promise<VetRecord[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<any>(
      `SELECT * FROM vet_records 
       WHERE pet_id = ? AND (title LIKE ? OR description LIKE ?)
       ORDER BY record_date DESC`,
      [petId, `%${searchTerm}%`, `%${searchTerm}%`]
    );
    
    return results.map(this.mapToVetRecord);
  }

  async updateVetRecord(id: string, updates: Partial<Omit<VetRecord, 'id' | 'petId' | 'createdAt' | 'updatedAt'>>): Promise<void> {
    const db = database.getDatabase();
    const fields = [];
    const values = [];
    
    if (updates.appointmentId !== undefined) {
      fields.push('appointment_id = ?');
      values.push(updates.appointmentId);
    }
    
    if (updates.category !== undefined) {
      fields.push('category = ?');
      values.push(updates.category);
    }
    
    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    
    if (updates.recordDate !== undefined) {
      fields.push('record_date = ?');
      values.push(updates.recordDate.toISOString());
    }
    
    if (updates.fileName !== undefined) {
      fields.push('file_name = ?');
      values.push(updates.fileName);
    }
    
    if (updates.originalName !== undefined) {
      fields.push('original_name = ?');
      values.push(updates.originalName);
    }
    
    if (updates.fileType !== undefined) {
      fields.push('file_type = ?');
      values.push(updates.fileType);
    }
    
    if (updates.fileSize !== undefined) {
      fields.push('file_size = ?');
      values.push(updates.fileSize);
    }
    
    if (updates.filePath !== undefined) {
      fields.push('file_path = ?');
      values.push(updates.filePath);
    }
    
    if (updates.thumbnailPath !== undefined) {
      fields.push('thumbnail_path = ?');
      values.push(updates.thumbnailPath);
    }
    
    if (fields.length === 0) return;
    
    values.push(id);
    await db.runAsync(
      `UPDATE vet_records SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  async deleteVetRecord(id: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync('DELETE FROM vet_records WHERE id = ?', [id]);
  }

  private mapToVetRecord(row: any): VetRecord {
    return {
      id: row.id,
      petId: row.pet_id,
      appointmentId: row.appointment_id,
      category: row.category,
      title: row.title,
      description: row.description,
      recordDate: new Date(row.record_date),
      fileName: row.file_name,
      originalName: row.original_name,
      fileType: row.file_type,
      fileSize: row.file_size,
      filePath: row.file_path,
      thumbnailPath: row.thumbnail_path,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}

export const vetRecordDao = new VetRecordDao();