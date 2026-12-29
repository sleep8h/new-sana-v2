<!-- 排行榜奖励弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">{{ $t("newYear.rankingReward") }}</div>
      <div class="content">
        <!-- 骨架屏 -->
        <template v-if="loading">
          <div class="top-item" v-for="n in 4" :key="n">
            <div class="skeleton sk-top"></div>
            <div class="list">
              <div class="item sk-item" v-for="m in 3" :key="m">
                <div class="skeleton sk-gift"></div>
                <div class="skeleton sk-info"></div>
              </div>
            </div>
          </div>
        </template>
        <template v-else>
          <!-- 第 4 到第 10 名奖励相同，只展示第 4 组并合并标题为 Top4-10 -->
          <div class="top-item" v-for="(item, index) in list.slice(0, 4)" :key="index">
            <div class="top">{{ index === 3 ? "Top4-10" : `Top${index + 1}` }}</div>
            <div class="list">
              <div class="item" v-for="(items, indexs) in item" :key="indexs">
                <div class="gift-img">
                  <div class="reward-img">
                    <img :src="items.rewardUrl" alt="" />
                  </div>
                </div>
                <sanaAutoText class="gift-info">
                  {{ rewardLabel(items) }}
                </sanaAutoText>
              </div>
            </div>
          </div>
        </template>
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
  content: {
    //内容
    type: String,
    default: "",
  },
  list: {
    //列表
    type: Array,
    default: () => [],
  },
  loading: {
    //是否展示骨架屏
    type: Boolean,
    default: false,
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
    // 底板 bg_prayerReward.png 为 736×1204 的 2 倍图，展示尺寸 368×602
    width: 368px;
    height: 602px;
    background: url("@/assets/activity/newYear/components/bg_prayerReward.png") no-repeat center center;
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
      font-size: 19px;
      margin: 30px auto 14px;
      background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    .content {
      width: 328px;
      height: calc(100% - 64px);
      box-sizing: border-box;
      overflow-y: auto;
      .top-item {
        display: flex;
        flex-direction: column;
        justify-content: flex-start;
        align-items: center;
        margin-bottom: 16px;
        .top {
          font-weight: bold;
          font-size: 17px;
          line-height: 22px;
          text-align: center;
          margin-bottom: 8px;
          background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
        }
        .list {
          width: 328px;
          box-sizing: border-box;
          display: flex;
          flex-wrap: wrap;
          justify-content: flex-start;
          align-items: flex-start;
          gap: 16px 5px;
          .item {
            // 奖励格子 bg_prayerReward10_reward_item.png 为 212×218 的 2 倍图，展示尺寸 106×109
            width: 106px;
            height: 127px;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            align-items: center;
            > .gift-img {
              width: 106px;
              height: 109px;
              display: flex;
              justify-content: center;
              align-items: flex-start;
              margin-bottom: 5px;
              background: url("@/assets/activity/newYear/components/bg_prayerReward10_reward_item.png") no-repeat center
                center;
              background-size: 100% 100%;
              .reward-img {
                width: 100px;
                height: 80px;
                display: flex;
                justify-content: center;
                align-items: center;
                margin-top: 9px;
                > img {
                  max-width: 100%;
                  max-height: 100%;
                  width: auto;
                  height: auto;
                  object-fit: contain;
                }
              }
            }
            > .gift-info {
              width: 80px;
              font-weight: bold;
              font-size: 14px;
              color: #fff0c2;
              line-height: 15px;
              text-align: center;
            }
          }
        }
      }
    }
    .toast-close {
      position: absolute;
      top: 17px;
      right: 15px;
      left: auto;
      // 关闭按钮 prayerReward10_close.png 为 82×86 的 2 倍图，展示尺寸 41×43
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/prayerReward10_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: 15px;
      }
    }
    // 骨架屏
    .skeleton {
      background: linear-gradient(
        90deg,
        rgba(255, 255, 255, 0.12) 25%,
        rgba(255, 255, 255, 0.3) 37%,
        rgba(255, 255, 255, 0.12) 63%
      );
      background-size: 400% 100%;
      animation: skeleton-shimmer 1.4s ease infinite;
      border-radius: 6px;
    }
    .sk-top {
      width: 90px;
      height: 14px;
      margin-bottom: 8px;
    }
    .sk-item {
      width: 106px;
      height: 127px;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;
    }
    .sk-gift {
      width: 100px;
      height: 90px;
      border-radius: 10px;
      margin-bottom: 5px;
    }
    .sk-info {
      width: 80px;
      height: 14px;
      border-radius: 7px;
    }
  }
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 50%;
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
