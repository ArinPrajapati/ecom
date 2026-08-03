import { db, migrate } from './db.js';
import { seedCars } from './catalog.js';

migrate();

const insertCar = db.prepare(`
  INSERT INTO cars (slug, make, model, year, trim, body_type, drivetrain, mileage, price_cents, stock, image_url, image_urls_json, description, specs_json)
  VALUES (@slug, @make, @model, @year, @trim, @bodyType, @drivetrain, @mileage, @priceCents, @stock, @imageUrl, @imageUrlsJson, @description, @specsJson)
  ON CONFLICT(slug) DO UPDATE SET
    make=excluded.make,
    model=excluded.model,
    year=excluded.year,
    trim=excluded.trim,
    body_type=excluded.body_type,
    drivetrain=excluded.drivetrain,
    mileage=excluded.mileage,
    price_cents=excluded.price_cents,
    stock=excluded.stock,
    image_url=excluded.image_url,
    image_urls_json=excluded.image_urls_json,
    description=excluded.description,
    specs_json=excluded.specs_json
`);

const refreshFts = db.prepare(`
  INSERT INTO cars_fts(rowid, slug, make, model, trim, body_type, drivetrain, description)
  VALUES (@id, @slug, @make, @model, @trim, @bodyType, @drivetrain, @description)
`);

const seed = db.transaction(() => {
  for (const car of seedCars) {
    insertCar.run({ ...car, imageUrlsJson: JSON.stringify(car.imageUrls), specsJson: JSON.stringify(car.specs) });
  }
  db.prepare('DELETE FROM cars_fts').run();
  const rows = db.prepare('SELECT * FROM cars ORDER BY id').all() as Array<any>;
  for (const row of rows) {
    refreshFts.run({
      id: row.id,
      slug: row.slug,
      make: row.make,
      model: row.model,
      trim: row.trim,
      bodyType: row.body_type,
      drivetrain: row.drivetrain,
      description: row.description
    });
  }
});

seed();
console.log(`Seeded ${seedCars.length} cars into data/ecom.sqlite`);
