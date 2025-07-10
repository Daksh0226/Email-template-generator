import { Schema } from 'mongoose';

export class AuditPlugin {
  static apply(schema: Schema): void {
    schema.pre('save', function (next) {
      const doc = this as any;

      if (doc._userInfo) {
        const { id, name } = doc._userInfo;

        if (doc.isNew) {
          doc.userId = id;
          doc.createdBy = name;
        }

        doc.updatedBy = name;
        delete doc._userInfo;

      }

      next();
    });
  }
}
