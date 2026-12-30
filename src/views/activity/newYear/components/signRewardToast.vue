<!-- 累计签到奖励弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">
        <span>{{ title }}</span>
      </div>
      <div class="sub-title"></div>
      <div class="content">
        <div class="list" :class="{ 'is-single': !isMultiple }">
          <!-- 单个奖励居中展示；多个奖励可左右滑动查看 -->
          <div class="item" v-for="(item, index) in list" :key="index">
            <div class="gift-img">
              <img :src="item.url" alt="" />
            </div>
            <sanaAutoText class="text">
              {{ `${item.rewardName}*${item.giftNum}D` }}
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
import { ref, computed } from "vue";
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

// 单个奖励时居中展示
const isMultiple = computed(() => props.list.length > 1);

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
    // 底板 bg_prayerReward1.png 为 608×603 的 2 倍图，展示尺寸 304×301
    width: 304px;
    height: 301px;
    background: url("@/assets/activity/newYear/components/bg_prayerReward1.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    .title,
    .sub-title {
      width: 250px;
      height: 23px;
      font-weight: bold;
      font-size: 19px;
      line-height: 23px;
      text-align: center;
      margin: 41px auto 0;
      display: flex;
      justify-content: center;
      align-items: center;
      > span {
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
      }
    }
    .sub-title {
      margin: 0 auto 17px;
    }
    .content {
      .list {
        width: 250px;
        height: 145px;
        // 多个奖励时左右滑动查看，单个时居中展示
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-x;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        gap: 8px;
        // 隐藏滚动条，保留滑动能力
        scrollbar-width: none;
        &::-webkit-scrollbar {
          display: none;
        }
        &.is-single {
          justify-content: center;
        }
        // 物理方向固定 ltr，避免阿语 RTL 下起始位置被镜像
        direction: ltr;
        .item {
          flex: 0 0 136px;
          width: 136px;
          height: 145px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          > .gift-img {
            width: 136px;
            height: 110px;
            margin: 0 auto 15px;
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
          > .text {
            width: 136px;
            font-weight: bold;
            font-size: 16px;
            color: #fff0c2;
            line-height: 20px;
            text-align: center;
          }
        }
      }
    }
    .toast-close {
      position: absolute;
      top: 16px;
      left: auto;
      right: 12px;
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/toast_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: 12px;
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
