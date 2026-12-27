<!-- 补签确认弹窗 -->
<template>
  <div class="toast" v-if="isShow">
    <div class="toast-mask" @click="closeModal"></div>
    <div class="toast-content">
      <div class="text">{{ $t("newYear.backSignatureConfirm") }}</div>
      <div class="reward">
        <div class="list">
          <div class="item">
            <div class="can-fill-index" :class="'date-' + canFillIndex" v-if="canFillIndex"></div>
            <div class="img-box">
              <img src="@/assets/activity/newYear/components/bg_back_signature_gift_reward.png" alt="" />
            </div>
          </div>
        </div>
      </div>
      <div class="btn">
        <div class="confirm" @click="confirm">{{ $t("newYear.confirm") }}</div>
        <div class="cancel" @click="closeModal">{{ $t("newYear.cancel") }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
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
  canFillIndex: {
    type: Number,
    default: 0,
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
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 10000;
    // 底板 bg_back_signature.png 为 550×517 的 2 倍图，展示尺寸 275×258
    width: 275px;
    height: 258px;
    background: url("@/assets/activity/newYear/components/bg_back_signature.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-items: center;
    .text {
      width: 207px;
      height: 45px;
      font-weight: bold;
      font-size: 15px;
      color: #120047;
      line-height: 20px;
      text-align: center;
      font-style: normal;
      margin: 32px auto 4px;
    }
    .reward {
      .list {
        display: flex;
        justify-content: center;
        align-items: center;
        .item {
          width: 106px;
          height: 108px;
          background: url("@/assets/activity/newYear/components/bg_back_signature_gift.png") no-repeat center center;
          background-size: 100% 100%;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          position: relative;
          .can-fill-index {
            position: absolute;
            top: 0;
            left: 0;
            z-index: 5;
            // 复用日历角标图片，按原图比例展示，高度统一 28px
            width: 24px;
            height: 24px;
            background-repeat: no-repeat;
            background-position: center;
            background-size: 100% 100%;
            &.date-1 {
              background-image: url("@/assets/activity/newYear/date_1.png");
            }
            &.date-2 {
              background-image: url("@/assets/activity/newYear/date_2.png");
            }
            &.date-3 {
              background-image: url("@/assets/activity/newYear/date_3.png");
            }
            &.date-4 {
              background-image: url("@/assets/activity/newYear/date_4.png");
            }
            &.date-5 {
              background-image: url("@/assets/activity/newYear/date_5.png");
            }
            &.date-6 {
              background-image: url("@/assets/activity/newYear/date_6.png");
            }
            &.date-7 {
              background-image: url("@/assets/activity/newYear/date_7.png");
            }
            &.date-8 {
              background-image: url("@/assets/activity/newYear/date_8.png");
            }
            &.date-9 {
              background-image: url("@/assets/activity/newYear/date_9.png");
            }
            &.date-10 {
              background-image: url("@/assets/activity/newYear/date_10.png");
            }
            &.date-11 {
              width: 28px;
              background-image: url("@/assets/activity/newYear/date_11.png");
            }
            &.date-12 {
              width: 32px;
              background-image: url("@/assets/activity/newYear/date_12.png");
            }
            &.date-13 {
              width: 32px;
              background-image: url("@/assets/activity/newYear/date_13.png");
            }
            &.date-14 {
              width: 32px;
              background-image: url("@/assets/activity/newYear/date_14.png");
            }
            &.date-15 {
              width: 32px;
              background-image: url("@/assets/activity/newYear/date_15.png");
            }
          }
          .img-box {
            width: 100px;
            height: 80px;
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
        }
      }
    }
    .btn {
      width: 100%;
      height: 56px;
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
        color: #fff0c2;
      }
    }
  }
}
</style>
