-- Deniz Market: Excel ürün şablonuyla uyumlu alış fiyatı alanı
alter table public.products add column if not exists purchase_price numeric(12,2) check (purchase_price is null or purchase_price >= 0);
create index if not exists products_barcode_idx on public.products (barcode) where barcode is not null;
