// Writes an Excel workbook without any package. Google Drive turns it into a Google Sheet with its formatting.
//
//   workbook([{ name, rows, widths, freeze: { rows, columns }, merges: ["A1:C1"], tab: "2B3038", grid: false }]) → Buffer
//
// A cell is a value, or { v, f, s }: a value, a formula without its "=", and a style such as
// { bold, italic, size, color, fill, wrap, align, valign, format, border }.

import { deflateRawSync } from "node:zlib";

const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

const CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = (buffer) => {
  let c = 0xffffffff;
  for (const b of buffer) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function zip(files) {
  const parts = [];
  const directory = [];
  let offset = 0;
  for (const [name, text] of files) {
    const raw = Buffer.from(text, "utf8");
    const data = deflateRawSync(raw);
    const path = Buffer.from(name);
    // Same date for every file, so the same pitch gives the same workbook.
    const head = Buffer.alloc(26);
    [20, 0x0800, 8, 0, 0x5821].forEach((v, i) => head.writeUInt16LE(v, i * 2));
    [crc32(raw), data.length, raw.length].forEach((v, i) => head.writeUInt32LE(v, 10 + i * 4));
    head.writeUInt16LE(path.length, 22);
    parts.push(Buffer.from("PK\x03\x04", "latin1"), head, path, data);
    const tail = Buffer.alloc(16);
    tail.writeUInt32LE(offset, 12);
    directory.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), head, tail.subarray(2), path);
    offset += 30 + path.length + data.length;
  }
  const list = Buffer.concat(directory);
  const end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4);
  end.writeUInt16LE(files.length, 6);
  end.writeUInt32LE(list.length, 8);
  end.writeUInt32LE(offset, 12);
  return Buffer.concat([...parts, list, Buffer.from("PK\x05\x06", "latin1"), end]);
}

export const column = (i) => (i >= 26 ? column(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));

function styles() {
  const fonts = ['<font><sz val="10"/><color rgb="FF1F2430"/><name val="Arial"/></font>'];
  const fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  const borders = ["<border><left/><right/><top/><bottom/><diagonal/></border>"];
  const formats = [];
  const cells = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  const known = new Map([["{}", 0]]);
  const put = (list, xml) => (list.includes(xml) ? list.indexOf(xml) : list.push(xml) - 1);
  return {
    id(s = {}) {
      const key = JSON.stringify(s);
      if (known.has(key)) return known.get(key);
      const font = put(fonts, `<font>${s.bold ? "<b/>" : ""}${s.italic ? "<i/>" : ""}<sz val="${s.size ?? 10}"/><color rgb="FF${s.color ?? "1F2430"}"/><name val="Arial"/></font>`);
      const fill = s.fill ? put(fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${s.fill}"/></patternFill></fill>`) : 0;
      const side = (n) => `<${n} style="thin"><color rgb="FF${s.border}"/></${n}>`;
      const border = s.border ? put(borders, `<border>${["left", "right", "top", "bottom"].map(side).join("")}<diagonal/></border>`) : 0;
      const format = s.format ? 164 + put(formats, esc(s.format)) : 0;
      cells.push(`<xf numFmtId="${format}" fontId="${font}" fillId="${fill}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="${s.valign ?? "top"}"${s.align ? ` horizontal="${s.align}"` : ""}${s.wrap ? ' wrapText="1"' : ""}/></xf>`);
      known.set(key, cells.length - 1);
      return cells.length - 1;
    },
    xml: () =>
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${formats.length ? `<numFmts count="${formats.length}">${formats.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${f}"/>`).join("")}</numFmts>` : ""}<fonts count="${fonts.length}">${fonts.join("")}</fonts><fills count="${fills.length}">${fills.join("")}</fills><borders count="${borders.length}">${borders.join("")}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${cells.length}">${cells.join("")}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
}

export function workbook(sheets) {
  const look = styles();
  const pages = sheets.map(({ rows, widths = [], freeze = {}, merges = [], tab, grid = true }) => {
    const body = rows
      .map((row, y) => {
        const cells = (row ?? [])
          .map((cell, x) => {
            const c = cell !== null && typeof cell === "object" ? cell : { v: cell };
            const s = look.id(c.s);
            const at = `r="${column(x)}${y + 1}"${s ? ` s="${s}"` : ""}`;
            if (c.f) return `<c ${at}><f>${esc(c.f)}</f></c>`;
            if (typeof c.v === "number" && Number.isFinite(c.v)) return `<c ${at}><v>${c.v}</v></c>`;
            if (c.v === null || c.v === undefined || c.v === "") return s ? `<c ${at}/>` : "";
            return `<c ${at} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
          })
          .join("");
        return cells ? `<row r="${y + 1}">${cells}</row>` : "";
      })
      .join("");
    const { rows: down = 0, columns: across = 0 } = freeze;
    const pane = down || across ? `<pane${across ? ` xSplit="${across}"` : ""}${down ? ` ySplit="${down}"` : ""} topLeftCell="${column(across)}${down + 1}" activePane="${across && down ? "bottomRight" : down ? "bottomLeft" : "topRight"}" state="frozen"/>` : "";
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${tab ? `<sheetPr><tabColor rgb="FF${tab}"/></sheetPr>` : ""}<sheetViews><sheetView workbookViewId="0"${grid ? "" : ' showGridLines="0"'}>${pane}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${widths.length ? `<cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : ""}<sheetData>${body}</sheetData>${merges.length ? `<mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>` : ""}</worksheet>`;
  });
  const NS = "http://schemas.openxmlformats.org";
  return zip([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${pages.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="${NS}/package/2006/relationships">${pages.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${pages.length + 1}" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", look.xml()],
    ...pages.map((xml, i) => [`xl/worksheets/sheet${i + 1}.xml`, xml]),
  ]);
}
