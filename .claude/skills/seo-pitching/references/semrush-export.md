# Reference: asking for Semrush exports

Send this as **one message**, in their language, with the domains, database and seeds filled in. Drop what you don't need. They need only a Semrush login; every export is the **CSV** option.

> Mở Semrush, chọn database **{main market}** (góc trên), rồi xuất giúp mình các file CSV sau:
>
> 1. **Organic Research → Positions**, nhập `{client domain}` → **Export → All → CSV**. Dùng cho traffic, dự báo và vị trí hiện tại.
> 2. Làm lại bước 1 cho từng đối thủ: `{competitor 1}`, `{competitor 2}`, `{competitor 3}`. Nếu quá nhiều dòng thì lọc **Position: Top 20** trước khi xuất.
> 3. **Keyword Magic Tool**, dán từng cụm sau, lọc **Volume từ 10**, rồi **Export → CSV**: `{seed 1}` · `{seed 2}` · `{seed 3}`
> 4. *(Nếu cần so sánh nhiều nước)* làm lại bước 1 cho `{client domain}` với database **{other market}**.
>
> Kéo thả tất cả file vào đây. Không cần sửa hay gộp gì.

The same in English:

> Open Semrush, set the database to **{main market}**, and export these as CSV:
>
> 1. **Organic Research → Positions** for `{client domain}` → **Export → All → CSV**. This gives traffic, the forecast and current rankings.
> 2. The same for each competitor: `{competitor 1}`, `{competitor 2}`, `{competitor 3}`. If a file is very large, filter **Position: Top 20** first.
> 3. **Keyword Magic Tool** for each of these, with **Volume from 10**: `{seed 1}` · `{seed 2}` · `{seed 3}`
> 4. *(To compare countries)* step 1 again for `{client domain}` in the **{other market}** database.
>
> Drop all files here. No need to edit or merge them.

## What each file fills
| Export | Fills | Without it |
| --- | --- | --- |
| Organic Positions, client | Overview traffic, forecast, "position" per keyword | No forecast: it would count keywords already won as growth |
| Organic Positions, competitors | Competitor traffic, rankings table | Competitors show no traffic |
| Keyword Magic | Search demand by topic | Only keywords somebody already ranks for |
| Keyword Gap (instead of the competitor exports) | Rankings table | |

## When something is off
- `keywords.mjs pool` says what it recognised in each file. Compare that with what you asked for before going on.
- An Excel file is refused: ask for CSV. A **screenshot** is a last resort: read the figures into the Sheet with `Source: Semrush (screenshot, <date>)`, but don't build a forecast on it.
- Semrush's free plan exports 10 rows. If a file has about 10, say so and ask someone with a full plan.
- Keep exports for another country out of `exports/`, next to `topics.json`, and name them under `otherMarkets`. Mixed in, they would change the main market's positions.
