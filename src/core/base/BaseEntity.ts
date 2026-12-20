export abstract class BaseEntity<TProps extends object> {
  public readonly id: string;
  protected readonly props: TProps;

  protected constructor(id: string, props: TProps) {
    if (!id.trim()) {
      throw new Error("Entity id cannot be empty.");
    }
    this.id = id;
    this.props = Object.freeze({ ...props });
  }

  public equals(other?: BaseEntity<TProps>): boolean {
    if (other === null || other === undefined) {
      return false;
    }
    if (this === other) {
      return true;
    }
    return this.id === other.id;
  }

  public toObject(): TProps & { id: string } {
    return {
      ...this.props,
      id: this.id,
    };
  }
}
