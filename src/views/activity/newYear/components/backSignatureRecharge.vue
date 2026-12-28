<!-- 补签失败充值弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="text">{{ $t("newYear.backSignatureRecharge") }}</div>
      <div class="btn">
        <div
          class="confirm"
          :class="{ 'press-active': activePress === 'recharge' }"
          @click="pressClick('recharge', () => confirm())"
          @animationend="onPressEnd"
        >
          {{ $t("newYear.recharge") }}
        </div>
        <div
          class="cancel"
          :class="{ 'press-active': activePress === 'cancel' }"
          @click="pressClick('cancel', () => closeModal())"
          @animationend="onPressEnd"
        >
          {{ $t("newYear.cancel") }}
        </div>
      </div>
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

const emit = defineEmits(["update:isShow", "close", "confirm"]);

const closeModal = () => {
  emit("update:isShow", false);
  emit("close");
};

const confirm = () => {
  emit("confirm");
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
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 10000;
    // 底板 bg_back_signature.png 为 550×517 的 2 倍图，展示尺寸 275×258
    width: 275px;
    height: 228px;
    background: url("@/assets/activity/newYear/components/bg_back_signature.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    .text {
      width: 207px;
      font-weight: bold;
      font-size: 15px;
      color: #120047;
      line-height: 20px;
      text-align: center;
      font-style: normal;
      margin: 30px auto 0;
    }
    .btn {
      width: 250px;
      height: 56px;
      margin-top: 40px;
      margin-bottom: 20px;
      box-sizing: border-box;
      display: flex;
      justify-content: space-between;
      align-items: center;
      .confirm,
      .cancel {
        // 按钮底图 confirm.png / cancel.png 为 251×113 的 2 倍图，展示尺寸 125×56
        width: 125px;
        height: 56px;
        background: url("@/assets/activity/newYear/components/confirm.png") no-repeat center center;
        background-size: 100% 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        font-weight: bold;
        font-size: 12px;
        line-height: 20px;
        text-align: center;
        color: #fff0c2;
        filter: drop-shadow(0px 2px 2px rgba(#000000, 0.55));
      }
      .cancel {
        background: url("@/assets/activity/newYear/components/cancel.png") no-repeat center center;
        background-size: 100% 100%;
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
