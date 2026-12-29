// 農曆。月份大小照香港天文台公布的公曆與農曆對照表(1930 到 2060 年)。瀏覽器內建的農曆有幾個月會差一天,所以不用。
const BASE = Date.UTC(1930, 0, 30) / 864e5, Y = '14iu010r021j0zau028q01ck0lvt01ft1cpf0237010r13yz023x012i0uol02as02890hw302391cfh0112023x0zvu014i02p10oqy02mi1gnp023b011y141h025101ci0s6d02w5018q0lg7023f1cgq012i0295107m028i02790tor02171inf00j1012l146h02p502oi0v1h02lh1wel021i00ja131x01cl02w911n602vm02li0l06021j1iom00nu01cl103t01ft01ar0tgr010r021n0guy012i1dn902as028910ur0239010t0re502451p62015e02p117pm02mi02hh0tgu011y02450gxe01ci14th01et018r0y3b02i301220l3q0295224y028i0279174b021700x70wnv014d02960i1e02oi1e0502lh021h0zot00xi014l0lnu02x51klu02vm02li13yu021j011y0qmt01g501ft'.match(/.{4}/g).map(x => parseInt(x, 36)), num = d => Date.UTC(+d.slice(0, 4), d.slice(5, 7) - 1, +d.slice(8)) / 864e5;
/** 每個月的第一天:[第幾天, 月, 是不是閏月, 有幾天]。 */
const M = []; { let d = BASE; for (const c of Y) { const leap = c >> 13; for (let i = 0, m = 0; m < 12 || (leap === 12 && i < 13); i++) { const l = leap && i === leap; if (!l) m++; const n = 29 + (c >> i & 1); M.push([d, m, l, n]); d += n; if (m === 12 && !(leap === 12 && i < 12)) break; } } }
/** 這一天是農曆幾月幾日。超出範圍是 null。n 是這個月有幾天。 */
export function lunar(date) { const d = num(date); let a = 0, b = M.length - 1; if (d < BASE || d >= M[b][0] + M[b][3]) return null; while (a < b) { const c = (a + b + 1) >> 1; M[c][0] <= d ? a = c : b = c - 1; } const [s, m, leap, n] = M[a]; return { m, d: d - s + 1, leap, n }; }
/** 這一天是不是農曆 m 月 dd 日。閏月不算;這個月沒有三十時,三十算在二十九。 */
export const isLunar = (date, m, dd) => { const x = lunar(date); return !!x && !x.leap && x.m === m && x.d === Math.min(dd, x.n); };
