export abstract class BaseService<T> {
  abstract create(data: Partial<T>): Promise<T>;

  // Updated: include userId for secure access
  abstract getAll(contextId: string, userId: string): Promise<T[]>;

  // Updated: include userId for secure deletion
  abstract delete(id: string, contextId: string, userId: string): Promise<void>;
}
