## Tujuan

- Buat user deploy

## Checklist

- [ ] buat user deploy
- [ ] tambah group webapp
- [ ] docker group bila diperlukan
- [ ] login pakai deploy

## Steps

```bash
sudo groupadd webapp
sudo adduser deploy -G webapp
```

## Verifikasi

```bash
id deploy
groups deploy
```
