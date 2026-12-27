<!-- 全部祈福奖励弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="title">
        <span>{{ $t("newYear.prayerReward") }}</span>
      </div>
      <div class="content">
        <div class="list">
          <div class="item" v-for="(item, index) in list" :key="index">
            <div class="reward-img">
              <img :src="item.rewardUrl" alt="" />
            </div>
            <sanaAutoText class="text" :key="new Date().getTime()">
              {{ `${store.language === "ar" ? item.rewardNameAr : item.rewardName}` }}
            </sanaAutoText>
          </div>
        </div>
      </div>
      <div class="toast-close" @click="closeModal"></div>
    </div>
  </div>
</template>

<script setup>
import { useMainStore } from "@/pinia/index.js";
const store = useMainStore();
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

const closeModal = () => {
  emit("update:isShow", false);
  emit("close");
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
    background: rgba(0, 0, 0, 0.75);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 9999;
  }
  .toast-content {
    position: fixed;
    z-index: 10000;
    width: 368px;
    height: 602px;
    background: url("@/assets/activity/newYear/components/bg_prayerReward.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    position: relative;
    .title {
      width: 300px;
      height: 23px;
      line-height: 23px;
      font-weight: bold;
      font-size: 19px;
      text-align: center;
      margin-top: 27px;
      margin-bottom: 15px;
      > span {
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0 2px 2px rgba(0, 0, 0, 0.55));
      }
    }
    .content {
      .list {
        width: 334px;
        height: 485px;
        overflow-y: auto;
        box-sizing: border-box;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        align-items: center;
        gap: 14px 8px;
        .item {
          width: 106px;
          height: 108px;
          background: url("@/assets/activity/newYear/components/bg_prayerReward_reward_item.png") no-repeat center
            center;
          background-size: 100% 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          .reward-img {
            width: 100px;
            height: 80px;
            margin-top: 6px;
            display: flex;
            justify-content: center;
            align-items: center;
            > img {
              max-width: 100px;
              max-height: 80px;
              width: auto;
              height: auto;
              object-fit: contain;
            }
          }
          > .text {
            width: 80px;
            font-weight: bold;
            font-size: 12px;
            color: #fff0c2;
            line-height: 15px;
            display: flex;
            justify-content: center;
            align-items: center;
          }
        }
      }
    }
    .toast-close {
      position: absolute;
      top: 5px;
      left: auto;
      right: 15px;
      width: 41px;
      height: 43px;
      background: url("@/assets/activity/newYear/components/bg_prayerReward_close.png") no-repeat center center;
      background-size: cover;
      html[dir="rtl"] & {
        right: auto;
        left: 15px;
      }
    }
  }
}
</style>
