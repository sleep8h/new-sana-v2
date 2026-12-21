<!-- 选择 CP 弹窗 -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="choose-modal">
      <div class="modal-header">
        <div class="title">{{ t("cp.chooseUser") }}</div>
        <div class="close-btn" @click="$emit('close')">✕</div>
      </div>

      <div class="cp-list">
        <div
          class="cp-item"
          :class="{ 'cp-item-selected': item.selected }"
          v-for="(item, index) in cpList"
          :key="index"
        >
          <div class="cp-avatars">
            <img :src="item.avatar" class="avatar" alt="" />
            <span class="love-icon">💗</span>
            <img :src="item.reAvatar || item.avatar" class="avatar" alt="" />
          </div>
          <div class="cp-names">
            <div class="name">{{ item.nick }}</div>
            <div class="name">{{ item.reNick || t("cp.me") }}</div>
          </div>
          <div class="choose-btn" @click="onChoose(item)">
            {{ item.selected ? t("cp.selected") : t("cp.choose") }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { showToast } from "vant";
import "vant/es/toast/style";
import * as api from "../api.js";

const emit = defineEmits(["close", "selected"]);
const { t } = useI18n();
const store = useMainStore();

// 父组件透传的 CP 列表（/page 返回的 cpList，ActivityCp2026CpVO: uid/nick/avatar/intimacy/loveValue/selected）
defineProps({
  cpList: {
    type: Array,
    default: () => [],
  },
});

const selecting = ref(false);

// 选择 CP（POST /select）
const onChoose = async (item) => {
  if (selecting.value) return;
  selecting.value = true;
  try {
    const res = await api.select(store, item.uid);
    if (res?.code === 200) {
      showToast(t("cp.selected"));
      emit("selected", item);
    } else {
      showToast(res?.message || t("cp.selectFail"));
    }
  } catch (e) {
    console.error("select error", e);
  } finally {
    selecting.value = false;
  }
};
</script>

<style lang="scss" scoped>
.modal-mask {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.6);
  z-index: 1000;
  display: flex;
  justify-content: center;
  align-items: center;

  .choose-modal {
    width: 90%;
    max-width: 400px;
    max-height: 80vh;
    background: linear-gradient(180deg, #ff69b4 0%, #ff1493 100%);
    border-radius: 16px;
    overflow-y: auto;
    padding: 16px;

    .modal-header {
      position: relative;
      text-align: center;
      margin-bottom: 16px;
      .title {
        font-size: 20px;
        font-weight: bold;
        color: #ffd700;
      }
      .close-btn {
        position: absolute;
        top: 0;
        right: 0;
        width: 28px;
        height: 28px;
        line-height: 28px;
        text-align: center;
        color: #fff;
        font-size: 18px;
      }
    }

    .cp-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      .cp-item {
        display: flex;
        align-items: center;
        padding: 12px;
        background: rgba(255,255,255,0.15);
        border-radius: 12px;
        &.cp-item-selected {
          background: rgba(255, 215, 0, 0.25);
          border: 1px solid #ffd700;
        }
        .cp-avatars {
          display: flex;
          align-items: center;
          .avatar {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            border: 2px solid #ffd700;
          }
          .love-icon {
            margin: 0 4px;
            color: #ffd700;
          }
        }
        .cp-names {
          flex: 1;
          margin-left: 12px;
          .name {
            color: #fff;
            font-size: 13px;
            line-height: 18px;
          }
        }
        .choose-btn {
          padding: 6px 16px;
          background: #ffd700;
          border-radius: 16px;
          color: #ff1493;
          font-weight: bold;
          font-size: 13px;
        }
      }
    }
  }
}
</style>
