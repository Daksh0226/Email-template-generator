export abstract class BaseService<T> {
  abstract create(data: Partial<T>): Promise<T>;
  abstract getAll(contextId: string): Promise<T[]>;
  abstract delete(id: string, contextId: string): Promise<void>;
}