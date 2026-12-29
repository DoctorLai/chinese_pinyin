/**
 * Converts the Chinese characters in a text to Pinyin and keeps everything else.
 *
 * @example
 * pinyin('你好世界'); // 'ni hao shi jie'
 * pinyin('你好世界', { tone: 'mark' }); // 'nǐ hǎo shì jiè'
 */
declare function pinyin(text: string, options?: pinyin.Options): string;

declare namespace pinyin {
  interface ReadingOptions {
    /**
     * Readings to use instead of the ones in the dictionary, by character or phrase.
     * Syllables are separated by spaces, with an optional tone from 1 to 5.
     *
     * @example
     * { 重要: 'zhong4 yao4', 觉: 'jue2' }
     */
    readings?: Record<string, string>;
  }

  interface Options extends ReadingOptions {
    /**
     * How to write tones: `ni hao`, `nǐ hǎo` or `ni3 hao3`.
     *
     * @default 'none'
     */
    tone?: "none" | "mark" | "number";
    /**
     * The text to put after a syllable.
     *
     * @default ' '
     */
    separator?: string;
    /**
     * Leaves out separators before punctuation and spaces, and adds them between
     * a syllable and the word or number in front of it.
     *
     * @default false
     */
    tidy?: boolean;
    /**
     * Starts every syllable with a capital letter.
     *
     * @default false
     */
    capitalize?: boolean;
  }

  /**
   * Converts a text to a URL slug made of lowercase ASCII letters, digits and hyphens.
   *
   * @example
   * pinyin.slugify('你好，世界！'); // 'ni-hao-shi-jie'
   */
  function slugify(text: string, options?: ReadingOptions): string;

  /**
   * Replaces every Chinese character with the first letter of its Pinyin.
   *
   * @example
   * pinyin.firstLetters('中国人'); // 'zgr'
   */
  function firstLetters(text: string, options?: ReadingOptions): string;
}

export = pinyin;
