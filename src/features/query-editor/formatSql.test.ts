import { describe, expect, it } from "vitest";
import { formatRange, formatSql } from "./formatSql";

describe("formatRange", () => {
  const doc = "select 1;\n\nselect 2 from t;\n";

  it("covers only the statement under the cursor, without its blank lines", () => {
    const range = formatRange(doc, doc.indexOf("2"), doc.indexOf("2"));
    expect(doc.slice(range!.from, range!.to)).toBe("select 2 from t");
  });

  it("keeps an explicit selection as-is", () => {
    const range = formatRange(doc, 0, 9);
    expect(range).toEqual({ from: 0, to: 9 });
  });

  it("returns null when there is nothing to format", () => {
    expect(formatRange("   \n\n  ", 3, 3)).toBeNull();
  });
});

describe("formatSql", () => {
  it("puts each JOIN at its FROM's level and keeps ON conditions one step in", () => {
    const sql = "select v.a, r.* from cms.rev r join cms.v v on v.cd = r.cd and v.id = 9 left outer join x on x.a = r.a where r.cd = 'A' and r.ym = '2025';";
    expect(formatSql(sql)).toBe([
      "select",
      "    v.a,",
      "    r.*",
      "from",
      "    cms.rev r",
      "join cms.v v on v.cd = r.cd",
      "    and v.id = 9",
      "left outer join x on x.a = r.a",
      "where",
      "    r.cd = 'A'",
      "    and r.ym = '2025';",
    ].join("\n"));
  });

  it("outdents JOINs inside a subquery to that subquery's FROM, and never touches literals", () => {
    const sql = "select * from (select * from a join b on a.id = b.id) t where t.note = 'x\n    join y';";
    expect(formatSql(sql)).toBe([
      "select",
      "    *",
      "from",
      "    (",
      "        select",
      "            *",
      "        from",
      "            a",
      "        join b on a.id = b.id",
      "    ) t",
      "where",
      "    t.note = 'x",
      "    join y';",
    ].join("\n"));
  });
});
