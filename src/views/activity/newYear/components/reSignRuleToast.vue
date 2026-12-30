<!-- 补签规则弹窗 -->
<template>
  <div class="toast" v-if="isShow" @click.self="closeModal">
    <div class="toast-content">
      <div class="title">
        <span>{{ $t("newYear.reSignRules") }}</span>
      </div>
      <div class="content">
        <p>{{ $t("newYear.reSignRulesText") }}</p>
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
  content: {
    //内容
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:isShow", "close"]);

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
  background: rgba(0, 0, 0, 0.55);
  .toast-content {
    position: relative;
    z-index: 10000;
    width: 275px;
    height: 258px;
    background: url("@/assets/activity/newYear/components/bg_back_signature.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    position: relative;
    box-sizing: border-box;
    padding: 37px 25px;
    .title {
      width: 165px;
      height: 18px;
      line-height: 18px;
      font-weight: bold;
      font-size: 15px;
      text-align: center;
      color: #120047;
    }
    .content {
      margin-top: 18px;
      width: 100%;
      height: 291px;
      overflow-y: auto;
      font-size: 15px;
      color: #120047;
      line-height: 20px;
      text-align: start;
    }
    .toast-close {
      position: absolute;
      top: 5px;
      left: auto;
      right: 6px;
      width: 47px;
      height: 49px;
      background: url("@/assets/activity/newYear/components/bg_rule_sign_close.png") no-repeat center center;
      background-size: 100% 100%;
      html[dir="rtl"] & {
        left: 6px;
        right: auto;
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
