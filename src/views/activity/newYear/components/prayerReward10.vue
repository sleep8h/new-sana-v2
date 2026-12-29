<!-- 祈福10次奖励弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">{{ $t("newYear.prayerReward") }}</div>
      <div class="sub-title">{{ $t("newYear.gotRewards") }}</div>
      <div class="content">
        <div class="list">
          <div class="item" v-for="(item, index) in list" :key="index">
            <div class="gift-img">
              <div class="reward-img">
                <img :src="item.rewardUrl" alt="" />
              </div>
            </div>
            <sanaAutoText class="text">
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
const props = defineProps({
  isShow: {
    //是否显示
    type: Boolean,
    default: false,
  },
  title: {
    //标题
    type: String,
    default: "",
  },
  list: {
    //列表
    type: Array,
    default: () => [],
  },
  content: {
    //内容
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:isShow", "close"]);

// 奖励文案：名称*数量，rewardType 11=金币、12=礼物 直接显示数量，其余（钻石）数量后加 D
const COUNT_REWARD_TYPES = [11, 12];
const rewardLabel = (item) => {
  const count = item.giftNum ?? item.rewardValue;
  if (count === undefined || count === null || count === "") return item.rewardName;
  const unit = COUNT_REWARD_TYPES.includes(Number(item.rewardType)) ? "" : "D";
  return `${item.rewardName}*${count}${unit}`;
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
    width: 368px;
    height: 743px;
    max-height: 92vh;
    background: url("@/assets/activity/newYear/components/bg_prayerReward10.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    box-sizing: border-box;
    padding-bottom: 20px;
    .title,
    .sub-title {
      width: 300px;
      line-height: 23px;
      text-align: center;
      font-weight: bold;
      font-size: 19px;
      margin: 60px auto 7px;
      background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    .sub-title {
      line-height: 18px;
      margin-top: 0px;
      margin-bottom: 25px;
      color: #fff0c2;
    }
    .content {
      width: 328px;
      height: calc(100% - 153px);
      box-sizing: border-box;
      overflow-y: auto;
      .list {
        width: 328px;
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-start;
        align-items: flex-start;
        gap: 16px 5px;
        overflow-y: auto;
        .item {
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
          > .text {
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
    .toast-close {
      position: absolute;
      top: 17px;
      right: 15px;
      left: auto;
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/prayerReward10_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: 15px;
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
