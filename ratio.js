// 비율 계산 — 확인일 2026-12-07. 수학 규칙이라 해마다 바뀌지 않는다.
// 비례식 a:b = c:d 에서 외항의 곱 = 내항의 곱 (a×d = b×c) → 빈칸 하나를 구한다.
function solve(a, b, c, d) {
  var v = [a, b, c, d], blank = v.map(function (x) { return x === null; });
  if (blank.filter(Boolean).length !== 1) return null;
  var r = blank[0] ? b * c / d : blank[1] ? a * d / c : blank[2] ? a * d / b : b * c / a;
  return isFinite(r) ? r : null; // 나누는 수가 0이면 못 푼다
}
// "1.5 : 2.25 : 3" 같은 글을 수 배열로. 쌍점·쉼표·공백·슬래시로 나눈다.
function parse(s) {
  var p = String(s).split(/[:：,，\s\/]+/).filter(Boolean);
  if (p.length < 2) return null;
  var v = p.map(Number);
  return v.every(function (x) { return isFinite(x) && x >= 0; }) && v.some(function (x) { return x > 0; }) ? { nums: v, text: p } : null;
}
function gcd(x, y) { while (y) { var t = x % y; x = y; y = t; } return x; }
// 소수 자릿수만큼 10^k를 곱해 정수로 만든 뒤 최대공약수로 나눈다 (부동소수 오차 없이 글자 기준으로 자릿수 셈)
function simplify(text) {
  var k = Math.max.apply(null, text.map(function (t) { var i = String(t).indexOf('.'); return i < 0 ? 0 : String(t).length - i - 1; }));
  if (k > 6) return null;
  var ints = text.map(function (t) { return Math.round(Number(t) * Math.pow(10, k)); });
  var g = ints.reduce(gcd);
  return g ? ints.map(function (x) { return x / g; }) : null;
}
// 합계 total을 비율 w(정수)대로 unit 단위로 나눈다. 남은 단위는 나머지가 큰 순(같으면 앞 사람)으로 1단위씩 → 합계가 정확히 맞는다.
// total이 unit으로 안 나눠떨어지면 그 자투리는 rest로 따로 돌려준다.
function split(total, w, unit) {
  var T = BigInt(Math.floor(total / unit)), S = BigInt(w.reduce(function (s, x) { return s + x; }, 0));
  var base = w.map(function (x) { return T * BigInt(x) / S; });
  var rem = w.map(function (x, i) { return { i: i, r: T * BigInt(x) % S }; });
  var left = Number(T - base.reduce(function (s, x) { return s + x; }, 0n));
  rem.sort(function (p, q) { return p.r === q.r ? p.i - q.i : (q.r > p.r ? 1 : -1); });
  for (var k = 0; k < left; k++) base[rem[k].i] += 1n;
  return { parts: base.map(function (x) { return Number(x) * unit; }), rest: total - Number(T) * unit };
}
if (typeof module !== 'undefined') module.exports = { solve: solve, parse: parse, simplify: simplify, split: split, gcd: gcd };

if (typeof require !== 'undefined' && require.main === module) {
  var a = require('assert');
  var near = function (x, y) { a.ok(Math.abs(x - y) < 1e-9, x + ' != ' + y); };
  // 비례식: 3:4 = 9:x → 3x = 36, x = 12 (교차 곱셈 표준 예시)
  near(solve(3, 4, 9, null), 12);
  near(solve(null, 4, 9, 12), 3); near(solve(3, null, 9, 12), 4); near(solve(3, 4, null, 12), 9);
  // 화면비 16:9 = 1920:x → 1080, 4:3 = x:600 → 800
  near(solve(16, 9, 1920, null), 1080); near(solve(4, 3, null, 600), 800);
  // 레시피: 2인분 밀가루 150g → 5인분 375g
  near(solve(2, 150, 5, null), 375);
  a.strictEqual(solve(3, 4, null, null), null); // 빈칸이 둘이면 못 푼다
  a.strictEqual(solve(0, 4, 9, null), null);     // 0으로 나누기
  // 약분
  a.deepStrictEqual(simplify(['12', '18']), [2, 3]);
  a.deepStrictEqual(simplify(['0.5', '1.5']), [1, 3]);
  a.deepStrictEqual(simplify(['1.5', '2.25', '3']), [2, 3, 4]);
  a.deepStrictEqual(simplify(['1920', '1080']), [16, 9]);
  a.deepStrictEqual(simplify(['0.1', '0.2']), [1, 2]); // 0.1+0.2 부동소수 함정 없음
  a.deepStrictEqual(parse('3 : 2, 1').nums, [3, 2, 1]);
  a.strictEqual(parse('5'), null); a.strictEqual(parse('0:0'), null); a.strictEqual(parse('a:1'), null);
  // 배분: 10만원 1:1:1 → 33,334/33,333/33,333 (합계 정확히 10만)
  a.deepStrictEqual(split(100000, [1, 1, 1], 1).parts, [33334, 33333, 33333]);
  // 10원 단위: 10만원 1:1:1 → 33,340/33,330/33,330
  a.deepStrictEqual(split(100000, [1, 1, 1], 10).parts, [33340, 33330, 33330]);
  // 3:2:1로 120만원 → 60만·40만·20만
  a.deepStrictEqual(split(1200000, [3, 2, 1], 1).parts, [600000, 400000, 200000]);
  // 자투리: 100,005원을 100원 단위 → 합 100,000 + 자투리 5
  var s = split(100005, [1, 1], 100); a.strictEqual(s.parts[0] + s.parts[1] + s.rest, 100005); a.strictEqual(s.rest, 5);
  // 무작위 1만 회: 합계가 항상 total−자투리, 각 몫은 정확한 몫과 1단위 이내
  for (var t = 0; t < 10000; t++) {
    var w = [], n = 2 + (t % 6); for (var i = 0; i < n; i++) w.push(1 + Math.floor(Math.random() * 50));
    var tot = Math.floor(Math.random() * 1e9), u = [1, 10, 100, 1000][t % 4], r = split(tot, w, u);
    a.strictEqual(r.parts.reduce(function (x, y) { return x + y; }, 0) + r.rest, tot);
    var W = w.reduce(function (x, y) { return x + y; }, 0);
    r.parts.forEach(function (p, i) { a.ok(Math.abs(p - (tot - r.rest) * w[i] / W) < u + 1e-6); });
  }
  console.log('ok 비율 계산 검증 통과');
}
