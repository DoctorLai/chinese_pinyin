import { describe, expect, test } from "vitest";
import source from "../data/pinyin.js";
import pinyin from "../index.js";

describe("pinyin without options", () => {
  test.each([
    ["我", "wo"],
    ["我是中国人", "wo shi zhong guo ren"],
    ["你好justyy", "ni hao justyy"],
    ["你好，我是 @aaa", "ni hao ，wo shi  @aaa"],
    ["建国路1号", "jian guo lu 1hao"],
    ["绿色的女人", "lv se de nv ren"],
    ["  你好\n世界  ", "ni hao \nshi jie"],
    ["no Chinese, 123", "no Chinese, 123"],
    ["𠀀你😀好", "𠀀ni 😀hao"],
    ["", ""],
  ])("converts %j to %j", (text, expected) => {
    expect(pinyin(text)).toBe(expected);
  });

  test("gives the same output as version 1.0 for every character", () => {
    const table = {};
    for (const line of source.split("\n")) {
      table[line.slice(0, 1)] = line.slice(1).split(",")[0].slice(0, -1);
    }
    const convertLikeVersion1 = (text) =>
      text
        .split("")
        .map((character) =>
          table[character] ? `${table[character]} ` : character,
        )
        .join("")
        .trim();

    const different = [];
    for (let code = 0; code <= 0xffff; code++) {
      const text = `${String.fromCharCode(code)}你${String.fromCharCode(code)}`;
      if (pinyin(text) !== convertLikeVersion1(text)) {
        different.push(text);
      }
    }
    expect(different).toEqual([]);
  });

  test("ignores extra arguments from callbacks", () => {
    expect(["你好", "世界"].map(pinyin)).toEqual(["ni hao", "shi jie"]);
    expect("say 你好!".replace(/[一-龥]+/, pinyin)).toBe("say ni hao!");
    expect(pinyin("你好", null)).toBe("ni hao");
  });

  test.each([undefined, null])("rejects %s", (text) => {
    expect(() => pinyin(text)).toThrow(TypeError);
  });
});

describe("tone", () => {
  test.each([
    ["妈麻马骂吗", "mā má mǎ mà ma"],
    ["高黑", "gāo hēi"],
    ["狗国", "gǒu guó"],
    ["六贵雄", "liù guì xióng"],
    ["女绿略", "nǚ lǜ lüè"],
  ])("marks %s as %s", (text, expected) => {
    expect(pinyin(text, { tone: "mark" })).toBe(expected);
  });

  test("writes numbers, with 5 for the neutral tone", () => {
    expect(pinyin("绿的", { tone: "number" })).toBe("lv4 de5");
  });

  test("rejects unknown values", () => {
    expect(() => pinyin("你", { tone: "loud" })).toThrow(
      'Unknown tone "loud", expected one of: none, mark, number',
    );
  });
});

describe("separator", () => {
  test("follows every syllable except the last", () => {
    expect(pinyin("你好，世界", { separator: "-" })).toBe("ni-hao-，shi-jie");
    expect(pinyin("北京", { separator: "" })).toBe("beijing");
  });

  test.each([null, 0])("rejects %s", (separator) => {
    expect(() => pinyin("你", { separator })).toThrow(TypeError);
  });
});

describe("tidy", () => {
  test.each([
    ["你好，我是 @aaa", "ni hao，wo shi @aaa"],
    ["你好@aaa", "ni hao @aaa"],
    ["建国路1号", "jian guo lu 1 hao"],
    ["iPhone手机", "iPhone shou ji"],
    ["100%棉", "100% mian"],
    ["中国(北京)市", "zhong guo (bei jing) shi"],
    ["《论语》说：“学而时习之。”", "《lun yu》shuo：“xue er shi xi zhi。”"],
    ["5元/斤", "5 yuan/jin"],
    ["𠀀你😀", "𠀀 ni 😀"],
  ])("converts %j to %j", (text, expected) => {
    expect(pinyin(text, { tidy: true })).toBe(expected);
  });
});

test("capitalize starts every syllable with a capital letter", () => {
  const options = { capitalize: true, tone: "mark" };
  expect(pinyin("安徽省abc", options)).toBe("Ān Huī Shěng abc");
});

describe("readings", () => {
  test("replace the dictionary for characters and phrases", () => {
    const readings = { 觉: "jue2", 重要: "zhong4 yao4" };
    expect(pinyin("觉得重要", { readings })).toBe("jue de zhong yao");
    expect(pinyin("觉得重要", { readings, tone: "mark" })).toBe(
      "jué dé zhòng yào",
    );
  });

  test("prefer the longest phrase", () => {
    const readings = { 重: "short1", 重要性: "long1", 重要: "middle1" };
    expect(pinyin("重要性重要重", { readings })).toBe("long middle short");
  });

  test("may merge syllables, leave out tones and use capital letters", () => {
    const readings = { 哪儿: "nar3", 娜: "na", 安: "An1" };
    expect(pinyin("哪儿安娜", { readings, tone: "mark" })).toBe("nǎr Ān na");
  });

  test("ignore an empty phrase", () => {
    expect(pinyin("你好", { readings: { "": "x" } })).toBe("ni hao");
  });
});

describe("slugify", () => {
  test.each([
    ["你好，世界！", "ni-hao-shi-jie"],
    ["北京市朝阳区建国路1号", "bei-jing-shi-chao-yang-qu-jian-guo-lu-1-hao"],
    ["  It's Café 绿茶 ＡＢＣ  ", "its-cafe-lv-cha-abc"],
    ["！？", ""],
  ])("converts %j to %j", (text, expected) => {
    expect(pinyin.slugify(text)).toBe(expected);
  });

  test("accepts readings", () => {
    const readings = { 重要: "zhong4 yao4" };
    expect(pinyin.slugify("重要通知", { readings })).toBe("zhong-yao-tong-zhi");
  });
});

describe("firstLetters", () => {
  test("keeps everything that is not Chinese", () => {
    expect(pinyin.firstLetters("中国人")).toBe("zgr");
    expect(pinyin.firstLetters(" 你好，World ")).toBe("nh，World");
  });

  test("accepts readings", () => {
    expect(pinyin.firstLetters("重要", { readings: { 重: "zhong4" } })).toBe(
      "zy",
    );
  });
});
