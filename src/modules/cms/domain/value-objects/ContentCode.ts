export class InvalidContentCodeError extends Error {
  public constructor(message: string) {
    super(message);
    this.name = "InvalidContentCodeError";
  }
}

const CONTENT_CODE_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class ContentCode {
  private readonly rawValue: string;

  private constructor(value: string) {
    this.rawValue = value;
  }

  public static create(input: string): ContentCode {
    const normalized = input
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (normalized.length < 2 || normalized.length > 80) {
      throw new InvalidContentCodeError(
        "Kode/slug konten harus terdiri dari 2 hingga 80 karakter.",
      );
    }

    if (!CONTENT_CODE_REGEX.test(normalized)) {
      throw new InvalidContentCodeError(
        "Kode/slug konten hanya boleh berisi huruf kecil, angka, dan tanda hubung.",
      );
    }

    return new ContentCode(normalized);
  }

  public get value(): string {
    return this.rawValue;
  }

  public toString(): string {
    return this.rawValue;
  }
}
