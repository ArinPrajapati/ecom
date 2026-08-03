export type Money = { cents: number; dollars: number; display: string };

export type Car = {
  id: number;
  slug: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  bodyType: string;
  drivetrain: string;
  mileage: number;
  price: Money;
  stock: number;
  imageUrl: string;
  imageUrls: string[];
  description: string;
  specs: Record<string, string>;
};

export type CarsResponse = {
  cars: Car[];
  facets: {
    makes: Array<{ make: string }>;
    bodyTypes: Array<{ bodyType: string }>;
    drivetrains: Array<{ drivetrain: string }>;
  };
  page: { limit: number; offset: number; count: number };
};

export type CartItem = { car: Car; quantity: number };

export async function fetchCars(params: Record<string, string>) {
  const search = new URLSearchParams(params);
  const response = await fetch(`/api/cars?${search.toString()}`);
  if (!response.ok) throw new Error('Could not load inventory');
  return (await response.json()) as CarsResponse;
}

export async function createOrder(payload: unknown, idempotencyKey: string) {
  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(payload)
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || 'Reservation failed');
    (error as any).data = data;
    throw error;
  }
  return data as { orderId: string; status: string; total: Money; payment: { providerReference: string; status: string } };
}
