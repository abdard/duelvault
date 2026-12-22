# DuelVault

Katalog 13.000+ kartu Yu-Gi-Oh!, **Deck Builder**, dan simulasi **Test Opening Hand** berbasis [YGOPRODeck API v7](https://ygoprodeck.com/api-guide/).

## Fitur Utama

- **Pencarian & Filter Cepat**: Filter berdasarkan nama kartu, *Archetype* populer (*Blue-Eyes, Dark Magician, HERO, Sky Striker, Branded*, dll.), *Attribute*, dan *Card Type* (*Effect, Fusion, Synchro, XYZ, Link, Spell, Trap*), lengkap dengan status **Banlist (TCG/OCG)**.
- **Deck Builder Resmi (`localStorage`)**: Otomatis memisahkan kartu **Main Deck (maks. 60)** dan **Extra Deck (maks. 15)**, membatasi maksimal 3 salinan per kartu, serta menghitung rasio Monster/Spell/Trap.
- **Test Opening Hand Simulator**: Kocok Main Deck dengan *Fisher-Yates* lalu tarik 5 kartu awal (+ tombol *Draw +1*) untuk menguji konsistensi tangan pembuka.
- **Export Format `.ydk`**: Unduh deck dalam format `.ydk` standar YGOPRO / EDOPro.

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
