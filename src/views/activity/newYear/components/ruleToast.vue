<!-- 规则弹窗 -->
<template>
  <div class="toast" v-if="isShow" @click.self="closeModal">
    <div class="toast-content">
      <div class="title">
        <span>{{ $t("newYear.rule") }}</span>
      </div>
      <div class="content">
        <p>{{ $t("newYear.rule1") }}</p>
        <p>{{ $t("newYear.rule2") }}</p>
        <p>{{ $t("newYear.rule2-1") }}</p>
        <p>{{ $t("newYear.rule3") }}</p>
        <p>{{ $t("newYear.rule4") }}</p>
        <p>{{ $t("newYear.rule5") }}</p>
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
  background: rgba(0, 0, 0, 0.55);
  .toast-content {
    position: relative;
    z-index: 10000;
    width: 308px;
    height: 408px;
    background: url("@/assets/activity/newYear/components/bg_rule.png") no-repeat center center;
    background-size: 100% 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
    padding: 60px 34px;
    .title {
      position: absolute;
      top: -17px;
      left: 50%;
      transform: translateX(-50%);
      width: 165px;
      height: 33px;
      font-weight: bold;
      font-size: 20px;
      line-height: 33px;
      text-align: center;
      background: url("@/assets/activity/newYear/components/bg_rule_title.png") no-repeat center center;
      background-size: 100% 100%;
      > span {
        background: linear-gradient(90deg, #fff0c2 0%, #ffd119 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
        filter: drop-shadow(0px 2px 2px rgba(0, 0, 0, 0.55));
      }
    }
    .content {
      width: 257px;
      height: 291px;
      overflow-y: auto;
      font-size: 14px;
      color: #120047;
      line-height: 20px;
      text-align: start;
    }
  }
}
</style>
