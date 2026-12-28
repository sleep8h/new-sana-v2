<!-- 名人堂弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">{{ $t("newYear.reSignRewardTitle") }}</div>
      <div class="content">
        <div class="list">
          <div class="item" v-for="(item, index) in visibleList" :key="index">
            <div class="avatar-box">
              <img :src="item.avatar || defaultAvatar" alt="" />
            </div>
            <div class="text">{{ item.nick }}</div>
          </div>
        </div>
      </div>
      <div
        class="more-btn"
        v-if="hasMore"
        :class="{ 'press-active': activePress === 'more' }"
        @click="pressClick('more', () => loadMore())"
        @animationend="onPressEnd"
      >
        <span>{{ $t("newYear.more") }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import defaultAvatar from "@/assets/common/user-avatar-default.png";

// 每页展示 9 个（3 行 × 3 列），点击「更多」再追加一页
const PAGE_SIZE = 9;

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

const visibleCount = ref(PAGE_SIZE);

const visibleList = computed(() => props.list.slice(0, visibleCount.value));

const hasMore = computed(() => props.list.length > visibleCount.value);

const loadMore = () => {
  visibleCount.value = props.list.length;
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
    // 底板 bg_hallOfFame.png 为 736×1375 的 2 倍图，展示尺寸 368×688
    width: 368px;
    height: 688px;
    max-height: 85vh;
    background: url("@/assets/activity/newYear/components/bg_hallOfFame.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    box-sizing: border-box;
    padding-bottom: 20px;
    .title {
      width: 300px;
      line-height: 23px;
      text-align: center;
      font-weight: bold;
      font-size: 19px;
      margin: 42px auto 26px;
      background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
    }
    .content {
      width: 323px;
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      .list {
        width: 321px;
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-start;
        align-items: center;
        gap: 16px 6px;
        .item {
          width: 103px;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          // 头像框 bg_hallOfFame_avatar.png 为 206×206 的 2 倍图，展示尺寸 103×103
          .avatar-box {
            width: 103px;
            height: 103px;
            display: flex;
            justify-content: center;
            align-items: center;
            background: url("@/assets/activity/newYear/components/bg_hallOfFame_avatar.png") no-repeat center center;
            background-size: 100% 100%;
            > img {
              width: 99px;
              height: 99px;
              border-radius: 50%;
              object-fit: cover;
            }
          }
          > .text {
            width: 106px;
            margin-top: 9px;
            font-weight: bold;
            font-size: 16px;
            line-height: 20px;
            text-align: center;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            background: linear-gradient(90deg, #c4944c 0%, #ffe054 100%);
            -webkit-background-clip: text;
            background-clip: text;
            color: transparent;
          }
        }
      }
    }
    .more-btn {
      // 按钮 bg_hallOfFame_more.png 为 363×92 的 2 倍图，展示尺寸 181×46
      width: 181px;
      height: 46px;
      margin-top: auto;
      margin-bottom: 43px;
      background: url("@/assets/activity/newYear/components/bg_hallOfFame_more.png") no-repeat center center;
      background-size: 100% 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-weight: bold;
      font-size: 28px;
      line-height: 46px;
      text-align: center;
      > span {
        background: linear-gradient(90deg, #ffffff 0%, #ffe054 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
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
