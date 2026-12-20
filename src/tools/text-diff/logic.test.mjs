import test from "node:test";
import assert from "node:assert/strict";
import {
  diffLines,
  MAX_DIFF_LINES_PER_INPUT,
  MAX_DIFF_TOTAL_CHARS,
  validateDiffInput,
} from "./logic.ts";

test("keeps unchanged lines after a leading insertion", () => {
  assert.deepEqual(diffLines("one\ntwo\nthree", "zero\none\ntwo\nthree"), [
    { kind: "added", text: "zero" },
    { kind: "same", text: "one" },
    { kind: "same", text: "two" },
    { kind: "same", text: "three" },
  ]);
});

test("aligns unchanged lines after deletion and replacement", () => {
  assert.deepEqual(diffLines("one\ntwo\nthree", "one\nthree"), [
    { kind: "same", text: "one" },
    { kind: "removed", text: "two" },
    { kind: "same", text: "three" },
  ]);
  assert.deepEqual(diffLines("one\ntwo", "one\nnew"), [
    { kind: "same", text: "one" },
    { kind: "removed", text: "two" },
    { kind: "added", text: "new" },
  ]);
});

test("handles empty and identical text", () => {
  assert.deepEqual(diffLines("", ""), []);
  assert.deepEqual(diffLines("", "new"), [{ kind: "added", text: "new" }]);
  assert.deepEqual(diffLines("old", ""), [{ kin©±¥µ¥ÑÌˆ°€ ¤€ôøì(€½¹ÍÐ¡…±™1¥µ¥Ð€ô€‰àˆ¹É•Á•…Ð¡5a}%}Q=Q1}!IL€¼€È¤ì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡Ù…±¥‘…Ñ•¥™™%¹ÁÕÐ¡¡…±™1¥µ¥Ð°¡…±™1¥µ¥Ð¤°ì½¬èÑÉÕ”ô¤ì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡Ù…±¥‘…Ñ•¥™™%¹ÁÕÐ ‰àˆ¹É•Á•…Ð¡5a}%}Q=Q1}!IL€¬€Ä¤°€ˆˆ¤°ì(€€€½¬è™…±Í”°(€€€É•…Í½¸è€‰Ñ½¼µµ…¹äµ¡…É…Ñ•ÉÌˆ°(€ô¤ì((€½¹ÍÐ…Ñ1¥¹•1¥µ¥Ð€ôÉÉ…ä¹™É½´¡ì±•¹Ñ è5a}%}1%9M}AI}%9AUPô°€¡|°¥¹‘•à¤€ôø(€€€MÑÉ¥¹œ¡¥¹‘•à¤°(€€¤¹©½¥¸ ‰q¸ˆ¤ì(€½¹ÍÐ½Ù•É1¥¹•1¥µ¥Ð€ô…Ñ1¥¹•1¥µ¥Ð€¬€‰q¹•áÑÉ„ˆì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡Ù…±¥‘…Ñ•¥™™%¹ÁÕÐ¡…Ñ1¥¹•1¥µ¥Ð°€ˆˆ¤°ì½¬èÑÉÕ”ô¤ì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡Ù…±¥‘…Ñ•¥™™%¹ÁÕÐ¡½Ù•É1¥¹•1¥µ¥Ð°€ˆˆ¤°ì(€€€½¬è™…±Í”°(€€€É•…Í½¸è€‰Ñ½¼µµ…¹äµ±¥¹•Ìˆ°(€ô¤ì)ô¤ì()Ñ•ÍÐ ‰ÕÍ•Ì™…ÍÐÁ…Ñ¡Ì™½È¥‘•¹Ñ¥…°…¹•µÁÑäµÍ¥‘”¥¹ÁÕÑÌˆ°€ ¤€ôøì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡‘¥™™1¥¹•Ì ‰Í…µ•q¹Ñ•áÐˆ°€‰Í…µ•q¹Ñ•áÐˆ¤°l(€€€ì­¥¹è€‰Í…µ”ˆ°Ñ•áÐè€‰Í…µ”ˆô°(€€€ì­¥¹è€‰Í…µ”ˆ°Ñ•áÐè€‰Ñ•áÐˆô°(€t¤ì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡‘¥™™1¥¹•Ì ˆˆ°€‰™¥ÉÍÑq¹Í•½¹ˆ¤°l(€€€ì­¥¹è€‰…‘‘•ˆ°Ñ•áÐè€‰™¥ÉÍÐˆô°(€€€ì­¥¹è€‰…‘‘•ˆ°Ñ•áÐè€‰Í•½¹ˆô°(€t¤ì(€…ÍÍ•ÉÐ¹‘••ÁÅÕ…°¡‘¥™™1¥¹•Ì ‰™¥ÉÍÑq¹Í•½¹ˆ°€ˆˆ¤°l(€€€ì­¥¹è€‰É•µ½Ù•ˆ°Ñ•áÐè€‰™¥ÉÍÐˆô°(€€€ì­¥¹è€‰É•µ½Ù•ˆ°Ñ•áÐè€‰Í•½¹ˆô°(€t¤ì*¤”deôÄ”äU5õU%ô”åUBÒÀ¢…òÂ–æFW‚’Óâ'&–v‡BÒ"²–æFW‚À¢’æ¦ö–â‚%Æâ"“°¢76W'BæFVWWVÂ‡fÆ–FFTF–fd–çWB†ÆVgBÂ&–v‡B’Â²ö³¢G'VRÒ“°¢76W'BæWVÂ†F–fdÆ–æW2†ÆVgBÂ&–v‡B’æÆVæwF‚ÂÔ…ôD”deôÄ”äU5õU%ô”åUB¢"“°§Ò“°