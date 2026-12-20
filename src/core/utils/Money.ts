export class InvalidMoneyError extends Error {
  public constructor(
    message = "Nominal uang harus berupa angka positif (> 0).",
  ) {
    super(message);
    this.name = "InvalidMoneyError";
  }
}

export class Money {
  private readonly amountRupiah: number;

  private constructor(amountRupiah: number) {
    this.amountRupiah = amountRupiah;
  }

  public static fromRupiah(value: number | bigint): Money {
    const numeric = typeof value === "bigint" ? Number(value) : value;
    if (!Number.isFinite(numeric) || numeric <= 0) {
      throw new InvalidMoneyError();
    }
    return new Money(Math.round(numeric));
  }

  public get value(): number {
    return this.amountRupiah;
  }

  public toFormattedRupiah(): string {
    return formatRupiah(this.amountRupiah);
  }
}

export function formatRupiah(amount: number | bigint): string {
  const numeric = typeof amount === "bigint" ? Number(amount) : amount;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(numeric);
}
