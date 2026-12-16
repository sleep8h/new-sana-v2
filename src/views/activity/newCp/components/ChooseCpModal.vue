<!-- 选择 CP 弹窗 -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="choose-modal">
      <div class="modal-header">
        <div class="title">{{ t("cp.chooseUser") }}</div>
        <div class="close-btn" @click="$emit('close')">✕</div>
      </div>

      <div class="cp-list">
        <div class="cp-item" v-for="(item, index) in cpList" :key="index">
          <div class="cp-avatars">
            <img :src="item.avatar" class="avatar" alt="" />
            <span class="love-icon">💗</span>
            <img :src="item.reAvatar" class="avatar" alt="" />
          </div>
          <div class="cp-names">
            <div class="name">{{ item.nick }}</div>
            <div class="name">{{ item.reNick }}</div>
          </div>
          <div class="choose-btn" @click="onChoose(item)">
            {{ t("cp.choose") }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { get } from "@/utils/http.js";
import { showToast } from "vant";
import "vant/es/toast/style";

const emit = defineEmits(["close", "selected"]);
const { t } = useI18n();
const store = useMainStore();

const cpList = ref([]);

// TODO: 替换为真实接口
const fetchList = async () => {
  try {
    const res = await get("/h5doings/activity/newCp/cpList", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      cpList.value = res.data.cpList || [];
    }
  } catch (e) {
    console.error("cpList error", e);
  }
};

const onChoose = (item) => {
  // TODO: 调用绑定 CP 接口
  showToast(t("cp.selected"));
  emit("selected", item);
};

onMounted(fetchList);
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
