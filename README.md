# Camel Finance

Full React + TypeScript finance tracker dengan struktur rapi.

## Run

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Struktur utama

- `src/components` untuk komponen UI kecil.
- `src/pages` untuk halaman utama.
- `src/store` untuk state management React Context + reducer.
- `src/utils` untuk logic finance, parsing rupiah, storage, dan analysis.
- `src/types` untuk type data.

## Catatan

Data disimpan di LocalStorage dengan key `camel_finance_data_v1`.
