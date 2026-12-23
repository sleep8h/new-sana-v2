<!-- CP 活动规则弹窗 -->
<template>
  <div class="rule-mask" @click.self="$emit('close')">
    <div class="rule-panel" role="dialog" aria-modal="true" :aria-label="t('cp.rule')">
      <div class="rule-title">{{ t("cp.rule") }}</div>
      <div class="rule-content">
        <p class="rule-item" v-for="index in 6" :key="index">
          {{ t(`cp.rule${index}`) }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from "vue-i18n";

defineEmits(["close"]);

const { t } = useI18n();
</script>

<style lang="scss" scoped>
.rule-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.6);

  .rule-panel {
    position: relative;
    width: 340px;
    height: 450px;
    background: url("@/assets/activity/newCp/ruleBg.png") center center no-repeat;
    background-size: 100% 100%;

    .rule-title {
      position: absolute;
      top: 5px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1;
      width: 113px;
      height: 35px;
      background: url("@/assets/activity/newCp/ruleTitle.png") center center no-repeat;
      background-size: 100% 100%;
      font-family: Inter, sans-serif;
      font-size: 22px;
      font-weight: bold;
      line-height: 35px;
      color: #93003b;
      text-align: center;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .rule-content {
      position: absolute;
      top: 65px;
      right: 31px;
      left: 31px;
      bottom: 44px;
      overflow-y: auto;
      overflow-x: hidden;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      .rule-item {
        margin: 0 0 17px;
        font-family: Inter, sans-serif;
        font-size: 17px;
        font-weight: bold;
        line-height: 20px;
        color: #120047;
        text-align: start;
        white-space: pre-line;
        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}
</style>
