/**
 * 数值统一缩写：K / M / B
 * - 保留两位小数，直接截断不四舍五入
 * - 去掉末尾多余的 0 与小数点：1.20M → 1.2M，1.00M → 1M
 * - 小于 1000 原样返回
 *
 * 例：1234 → 1.23K，128640 → 128.64K，1200000 → 1.2M，9999999 → 9.99M，2500000000 → 2.5B
 */
export const formatNum = (num) => {
  const n = Number(num) || 0;
  const abs = Math.abs(n);

  let unit = "";
  let divisor = 1;
  if (abs >= 1e9) {
    unit = "B";
    divisor = 1e9;
  } else if (abs >= 1e6) {
    unit = "M";
    divisor = 1e6;
  } else if (abs >= 1e3) {
    unit = "K";
    divisor = 1e3;
  }

  if (!unit) return `${n}`;

  // 用 n*100 再除以 divisor 的整数运算截断，避免 (n/divisor)*100 产生 12863.9999 这类浮点误差
  const truncated = Math.trunc((n * 100) / divisor) / 100;
  // parseFloat 会去掉末尾的 0：1.20 → 1.2、1.00 → 1
  return `${parseFloat(truncated.toFixed(2))}${unit}`;
};
