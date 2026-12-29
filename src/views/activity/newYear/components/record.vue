<!-- 积分不足提示弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">{{ $t("newYear.record") }}</div>
      <div class="list">
        <div class="item" v-for="(item, index) in list" :key="index">
          <div class="time">{{ formatDate(item.time) }}</div>
          <div class="gift-img">
            <img :src="item.rewardUrl" alt="" />
          </div>
          <div class="num" v-if="showDay(item)">{{ $t("newYear.dayText", { num: item.giftNum }) }}</div>
          <!-- <sanaAutoText class="num" :key="new Date().getTime()">
            {{ `${item.rewardName}*${item.giftNum}` }}
          </sanaAutoText> -->
        </div>
      </div>
      <div class="content">
        <p>{{ content }}</p>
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
import { computed, ref, watch } from "vue";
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
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits(["update:isShow", "close"]);

const closeModal = () => {
  emit("update:isShow", false);
  emit("close");
};

const formatDate = (time) => {
  const date = new Date(time);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month < 10 ? "0" + month : month}-${day < 10 ? "0" + day : day}`;
};

// giftType 11=金币、12=礼物 不展示天数
const COUNT_REWARD_TYPES = [11, 12];
const showDay = (item) => !COUNT_REWARD_TYPES.includes(Number(item.giftType));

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
    height: 487px;
    background: url("@/assets/activity/newYear/components/bg_record.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    .title {
      height: 23px;
      font-weight: bold;
      font-size: 20px;
      line-height: 23px;
      text-align: center;
      margin: 30px auto 13px;
      background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    .list {
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      align-items: center;
      width: 314px;
      height: 374px;
      overflow-y: auto;
      gap: 6px;
      .item {
        width: 314px;
        height: 70px;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        position: relative;
        box-sizing: border-box;
        padding: 0 21px;
        flex-shrink: 0;
        background: url("@/assets/activity/newYear/components/bg_record_item.png") no-repeat center center;
        background-size: 100% 100%;
        .time {
          width: 57px;
          height: 20px;
          font-weight: bold;
          font-size: 16px;
          color: #fff0c2;
          line-height: 20px;
          text-align: start;
          margin-right: 5px;
        }
        .gift-img {
          width: 51px;
          height: 43px;
          margin-inline-end: 3px;
          margin-inline-start: auto;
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
        .num {
          width: auto;
          height: 20px;
          font-weight: bold;
          font-size: 16px;
          color: #fff099;
          line-height: 20px;
          white-space: nowrap;
          // 强制按「*数字 + 单位」的 LTR 顺序渲染，避免阿语 RTL 下星号跑到数字右侧
          direction: ltr;
          unicode-bidi: isolate;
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
      background: url("@/assets/activity/newYear/components/record_close.png") no-repeat center center;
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
