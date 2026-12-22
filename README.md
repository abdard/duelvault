# DuelVault

Katalog 14.000+ kartu Yu-Gi-Oh!, **Deck Builder**, **Import/Export `.ydk`**, dan **Mini Duel Arena (Speed Duel vs AI)** berbasis [YGOPRODeck API v7](https://ygoprodeck.com/api-guide/).

## Fitur Utama

- **Mini Duel Arena (Bisa Dimainkan Langsung vs AI)**: Mode Speed Duel `4000 LP` memakai deck kamu sendiri (atau starter deck otomatis), lengkap dengan Summon ATK/DEF, aktivasi Spell/Trap, Direct Attack, giliran AI otomatis, dan log pertarungan.
- **Katalog 14.000+ Kartu (`?card=...`)**: Filter *Archetype*, *Attribute*, *Level*, *Card Type*, dan pengurutan (*Nama / ATK Tertinggi / Level*), badge *Archetype* yang bisa diklik, harga estimasi pasar (TCGPlayer), serta dukungan tombol **Back** browser & **Salin Link**.
- **Deck Builder Resmi + Banlist Warning**: Pemisahan otomatis Main Deck (60) & Extra Deck (15), batas 3 salinan, peringatan **Banlist TCG** (*Forbidden/Limited/Semi-Limited*), estimasi total harga deck, **Test Opening Hand**, serta **Import & Export `.ydk`**.

## Stack

- React 19 + TypeScript + Vite 6 + Tailwind CSS v4
- YGOPRODeck API v7
- Vitest

## Menjalankan Secara Lokal

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```
