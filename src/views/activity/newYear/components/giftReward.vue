<!-- 礼盒等级奖励弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content" :class="`content-${Math.min(list.length, 4)}`">
      <div class="title">{{ $t("newYear.giftBoxTitle", { number: level }) }}</div>
      <div class="content">
        <div class="list" :class="`count-${Math.min(list.length, 4)}`" v-if="list.length > 0">
          <div class="item" v-for="(item, index) in list" :key="index">
            <div class="gift-img">
              <img :src="item.rewardUrl" alt="" />
            </div>
            <sanaAutoText class="gift-info">
              {{ rewardLabel(item) }}
            </sanaAutoText>
          </div>
        </div>
      </div>
      <div
        class="toast-close"
        :class="{ 'press-active': activePress === 'close' }"
        @click="pressClick('close', () => closeModal())"
        @animationend="onPressEnd"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useMainStore } from "@/pinia/index.js";
const store = useMainStore();
const props = defineProps({
  isShow: {
    //是否显示
    type: Boolean,
    default: false,
  },
  level: {
    //礼盒等级
    type: Number,
    default: 1,
  },
  list: {
    //该等级对应的奖励
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:isShow", "close"]);

// 奖励文案：名称*数量，rewardType 11=金币、12=礼物 直接显示数量，其余（钻石）数量后加 D
const COUNT_REWARD_TYPES = [11, 12];
const rewardLabel = (item) => {
  const name = store.language === "ar" ? item.rewardNameAr || item.rewardName : item.rewardName;
  const count = item.rewardValue ?? item.giftNum;
  if (count === undefined || count === null || count === "") return name;
  const unit = COUNT_REWARD_TYPES.includes(Number(item.rewardType)) ? "" : "D";
  return `${name}*${count}${unit}`;
};

const closeModal = () => {
  emit("update:isShow", false);
  emit("close");
};

// 点击态：按下动画播放完再执行原点击逻辑
const activePress = ref("");
let pendingPressAction = null;
const pressClick = (key, action) => {
  if (activePress.value) return;
  activePress.value = key;
  pendingPressAction = action;
};
const onPressEnd = (e) => {
  // 只响应自身动画，忽略子元素动画冒泡
  if (e.target !== e.currentTarget) return;
  activePress.value = "";
  const action = pendingPressAction;
  pendingPressAction = null;
  if (action) action();
};
</script>

<style scoped lang="scss">
.toast {
  width: 100vw;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  .toast-mask {
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.55);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
  }
  .toast-content {
    position: fixed;
    z-index: 10000;
    width: 304px;
    height: 301px;
    background: url("@/assets/activity/newYear/components/bg_giftReward.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    .title {
      width: 300px;
      line-height: 23px;
      text-align: center;
      font-weight: bold;
      font-size: 16px;
      margin: 30px auto 14px;
      background: linear-gradient(90deg, #ffed9c 0%, #ffe054 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    // 标题外边距按奖励数量区分
    &.content-1 .title {
      margin: 45px auto 11px !important;
    }
    &.content-2 .title {
      margin: 41px auto 30px !important;
    }
    &.content-3 .title {
      margin: 30px auto 20px !important;
    }
    &.content-4 .title {
      margin: 30px auto 20px !important;
    }
    .content {
      width: 100%;
      height: calc(100% - 64px);
      box-sizing: border-box;
      overflow-y: auto;
      // 奖励按数量切换排布：1 个=大图居中，2 个=一行两个，3 个=上 1 下 2，4 个=两行两列
      .list {
        width: 100%;
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-content: flex-start;
        gap: 0 35px;
        .item {
          // 固定宽度，否则文字容器被内容撑开，sanaAutoText 判断不出溢出就不会滚动
          width: 107px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          > .gift-img {
            display: flex;
            justify-content: center;
            align-items: center;
            > img {
              max-width: 100%;
              max-height: 100%;
              width: auto;
              height: auto;
              object-fit: contain;
            }
          }
          > .gift-info {
            width: 100%;
            font-weight: bold;
            font-size: 16px;
            line-height: 20px;
            text-align: center;
            // 渐变必须放在内层 span 上：span 有 transform 滚动动画，
            // 若放容器上 background-clip: text 的裁剪会失效，导致文字看不见（只剩 DOM 在动）
            :deep(span) {
              flex-shrink: 0;
              white-space: nowrap;
              background: linear-gradient(90deg, #ffed9c 0%, #ffe054 100%);
              -webkit-background-clip: text;
              background-clip: text;
              color: transparent;
            }
          }
        }
        // 1 个奖励：单个大图居中
        &.count-1 {
          .item {
            width: 152px;
            > .gift-img {
              width: 152px;
              height: 152px;
              margin-bottom: 11px;
            }
          }
        }
        // 2 个奖励：两个并排
        &.count-2 {
          width: 249px !important;
          gap: 0 35px;
          margin: 0 auto;
          .item {
            width: 107px;
            > .gift-img {
              width: 107px;
              height: 107px;
              margin-bottom: 17px;
            }
          }
        }
        // 3 个奖励：第一个占满一行居中，后两个并排
        &.count-3 {
          .item:first-child {
            width: 100%;
            margin-bottom: 17px;
            > .gift-img {
              width: 83px;
              height: 71px;
              > img {
                max-width: 83px;
                max-height: 71px;
              }
            }
            .gift-info {
              width: 100%;
            }
          }
          .item {
            width: 83px;
            > .gift-img {
              height: 71px;
              > img {
                max-width: 83px;
                max-height: 71px;
              }
            }
          }
        }
        &.count-4 {
          width: 202px !important;
          gap: 0 35px;
          margin: 0 auto;
          .item {
            width: 83px;
            margin-bottom: 10px;
            > .gift-img {
              width: 83px;
              height: 71px;
              > img {
                max-width: 83px;
                max-height: 71px;
              }
            }
            .gift-info {
              width: 83px;
            }
          }
        }
      }
    }
    .toast-close {
      position: absolute;
      top: -33px;
      right: -9px;
      left: auto;
      // 关闭按钮 prayerReward10_close.png 为 82×86 的 2 倍图，展示尺寸 41×43
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/bg_giftReward_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: -9x;
      }
    }
  }
}

// 点击态：按下缩小提亮再回弹（用独立 scale 属性，避免覆盖已有的 transform 定位）
.press-active {
  animation: press-scale 0.3s ease;
}

@keyframes press-scale {
  0%,
  100% {
    scale: 1;
    filter: brightness(1);
  }
  50% {
    scale: 0.92;
    filter: brightness(1.15);
  }
}
</style>
