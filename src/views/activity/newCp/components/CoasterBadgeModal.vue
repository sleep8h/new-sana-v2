<!-- 档位达成 CP 列表弹窗：顶部档位胶囊 + 双列 CP 卡片（最多 30 对） -->
<template>
  <div class="badge-mask" @click.self="$emit('close')">
    <div class="badge-panel">
      <!-- 关闭按钮 -->
      <!-- <div class="close-btn" @click="$emit('close')"></div> -->

      <!-- 档位胶囊：honorHallItemTitle 切图 -->
      <div class="panel-lv">{{ formatNum(lv) }}</div>

      <!-- CP 列表：两列，每对 CP = 双头像 + 心 + 两个昵称；内容超出时自动循环滚动 -->
      <div
        class="cp-grid"
        ref="gridRef"
        @touchstart.passive="pauseAutoScroll"
        @touchend="resumeAutoScroll"
        @touchcancel="resumeAutoScroll"
        @mouseenter="pauseAutoScroll"
        @mouseleave="resumeAutoScroll"
      >
        <div class="cp-cell" v-for="(cp, index) in list" :key="index">
          <div class="cp-avatars">
            <div class="avatar">
              <img :src="cp.avatar" alt="" />
              <div>
                <span>{{ cp.nick || "Username" }}</span>
              </div>
            </div>
            <span class="heart"></span>
            <div class="re-avatar">
              <img :src="cp.reAvatar" alt="" />
              <div>
                <span>{{ cp.reNick || "Username" }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="list-empty" v-if="!list.length">{{ t("common.noData") }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from "vue";
import { useI18n } from "vue-i18n";
import { formatNum } from "../utils.js";

const props = defineProps({
  // 当前档位（爱心值阈值）
  lv: {
    type: [Number, String],
    default: 0,
  },
  // 该档位达成的 CP 列表（最多 30 对，字段 avatar/reAvatar/nick/reNick）
  list: {
    type: Array,
    default: () => [],
  },
});
defineEmits(["close"]);

const { t } = useI18n();

const gridRef = ref(null);

// 每秒滚动距离（375 设计稿 px），按当前根字号换算，跟随 rem 等比缩放
const AUTO_SCROLL_SPEED = 24;

let rafId = null;
let periodOffset = 0; // 一个循环周期的滚动距离（px）
let offset = 0; // 累积滚动位置，避免直接读写 scrollTop 被取整卡住
let paused = false;
let lastTime = 0;

const stopAutoScroll = () => {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
};

const startAutoScroll = async () => {
  stopAutoScroll();
  await nextTick();
  const el = gridRef.value;
  const count = props.list.length;
  if (!el || !count) return;

  const firstCell = el.children[0];
  const nextCycleCell = el.children[count * 2];
  if (!firstCell || !nextCycleCell) return;
  periodOffset = nextCycleCell.offsetTop - firstCell.offsetTop;
  // 内容不够一个循环周期（不足一屏）时不滚动
  if (periodOffset <= 0 || el.scrollHeight - el.clientHeight < periodOffset) return;

  const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 37.5;
  const speed = (AUTO_SCROLL_SPEED * remPx) / 37.5;

  offset = el.scrollTop;
  lastTime = 0;
  const step = (now) => {
    if (!lastTime) lastTime = now;
    // 切后台回来时 delta 会很大，做上限保护
    const delta = Math.min(now - lastTime, 64);
    lastTime = now;
    if (paused) {
      // 用户手动拖动后，重新对齐当前滚动位置
      offset = el.scrollTop;
    } else {
      offset += (speed * delta) / 1000;
      // 每滚过一个周期就回到周期起点，内容重复所以视觉上是无缝的
      if (offset >= periodOffset) offset %= periodOffset;
      el.scrollTop = offset;
    }
    rafId = requestAnimationFrame(step);
  };
  rafId = requestAnimationFrame(step);
};

// 触摸/悬停时暂停，避免与手动滑动抢滚动
const pauseAutoScroll = () => {
  paused = true;
};
const resumeAutoScroll = () => {
  paused = false;
};

onMounted(startAutoScroll);
onUnmounted(stopAutoScroll);
</script>

<style lang="scss" scoped>
.badge-mask {
  position: fixed;
  z-index: 1000;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;

  .badge-panel {
    position: relative;
    width: 365px;
    height: 501px;
    padding: 49px 5px 13px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    background: url("@/assets/activity/newCp/coasterBadgeBg.png") center center
      no-repeat;
    background-size: 100% 100%;

    // /* 关闭按钮：signClose 切图 */
    // .close-btn {
    //   position: absolute;
    //   top: -12px;
    //   right: -12px;
    //   z-index: 3;
    //   width: 34px;
    //   height: 34px;
    //   background: url("@/assets/activity/newCp/signClose.png") center center
    //     no-repeat;
    //   background-size: 100% 100%;
    //   cursor: pointer;
    // }

    /* 档位胶囊：honorHallItemTitle 切图 */
    .panel-lv {
      position: absolute;
      top: -17px;
      left: 50%;
      transform: translateX(-50%);
      width: 180px;
      height: 34px;
      line-height: 34px;
      text-align: center;
      background: url("@/assets/activity/newCp/coasterBadgeTitle.png") center
        center no-repeat;
      background-size: 100% 100%;
      font-family: Inter, sans-serif;
      font-size: 22px;
      font-weight: bold;
      color: #93003b;
    }

    /* 双列 CP 列表 */
    .cp-grid {
      width: 352px;
      height: 439px;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      // 自动滚动时隐藏滚动条
      scrollbar-width: none;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        display: none;
      }
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-start;
      align-items: flex-start;
      gap: 20px 24px;

      .cp-cell {
        width: 164px;
        height: 99px;
        display: flex;
        flex-direction: column;
        align-items: center;

        .cp-avatars {
          width: 164px;
          height: 84px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          .avatar,
          .re-avatar {
            width: 84px;
            height: 84px;
            box-sizing: border-box;
            border-radius: 50%;
            overflow: hidden;
            display: flex;
            justify-content: center;
            align-items: center;
            background: linear-gradient(
              36.61deg,
              #cb6777 4.75%,
              #ffbed8 95.25%
            );
            img {
              width: 80px;
              height: 80px;
              border-radius: 50%;
              object-fit: cover;
            }
            > div {
              position: absolute;
              top: 84px;
              // 昵称宽度按头像宽（两头像重叠 4px，取 80px），超出用省略号截断
              width: 80px;
              height: 15px;
              line-height: 15px;
              font-size: 12px;
              font-weight: bold;
              text-align: center;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
              // 省略号由外层绘制，取渐变主色，避免与内层渐变文字不同色
              color: #ffd663;
              font-family: Noto Sans;
              > span {
                background: linear-gradient(
                  89.97deg,
                  #ffd663 2.43%,
                  #fffba2 50.3%,
                  #ffc01e 98.17%
                );
                -webkit-background-clip: text;
                background-clip: text;
                -webkit-text-fill-color: transparent;
              }
            }
          }

          .re-avatar {
            margin-left: -4px;
          }

          /* 中间小爱心 */
          .heart {
            position: absolute;
            left: 50%;
            top: 50%;
            z-index: 2;
            width: 27px;
            height: 23px;
            transform: translate(-50%, -50%);
            background: url("@/assets/activity/newCp/chooseCpIcon.png") center
              center no-repeat;
            background-size: 100% 100%;
            pointer-events: none;
          }
        }
      }
    }

    .list-empty {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 13px;
      color: #ffe1f0;
    }
  }
}
</style>
