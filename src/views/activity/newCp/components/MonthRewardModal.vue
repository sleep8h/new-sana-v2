<!-- 月榜奖励弹窗 -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="reward-modal">
      <div class="modal-header">
        <div class="title">{{ t("cp.monthReward") }}</div>
        <div class="close-btn" @click="$emit('close')">✕</div>
      </div>

      <!-- TOP1：4 个宝箱 -->
      <div class="reward-group">
        <div class="group-no">TOP1</div>
        <div class="reward-grid">
          <div class="reward-item" v-for="(item, index) in top1List" :key="index">
            <img :src="item.rewardUrl" class="reward-img" alt="" />
            <div class="reward-name">{{ item.rewardName }}</div>
          </div>
        </div>
      </div>

      <!-- TOP2：1 个宝箱 -->
      <div class="reward-group">
        <div class="group-no">TOP2</div>
        <div class="reward-grid">
          <div class="reward-item" v-for="(item, index) in top2List" :key="index">
            <img :src="item.rewardUrl" class="reward-img" alt="" />
            <div class="reward-name">{{ item.rewardName }}</div>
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

defineEmits(["close"]);

const { t } = useI18n();
const store = useMainStore();

const top1List = ref([]);
const top2List = ref([]);

// TODO: 替换为真实接口
const fetchData = async () => {
  try {
    const res = await get("/h5doings/activity/newCp/monthRewards", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      top1List.value = res.data.top1List || [];
      top2List.value = res.data.top2List || [];
    }
  } catch (e) {
    console.error("monthRewards error", e);
  }
};

onMounted(fetchData);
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

  .reward-modal {
    width: 90%;
    max-width: 400px;
    max-height: 80vh;
    background: linear-gradient(180deg, #ffb6c1 0%, #ff69b4 100%);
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
        color: #fff;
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

    .reward-group {
      margin-bottom: 20px;
      .group-no {
        text-align: center;
        color: #ffd700;
        font-weight: bold;
        font-size: 18px;
        margin-bottom: 12px;
      }
      .reward-grid {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 12px;
        .reward-item {
          width: 80px;
          text-align: center;
          .reward-img {
            width: 80px;
            height: 80px;
            border-radius: 8px;
            border: 2px solid #ffd700;
            object-fit: cover;
          }
          .reward-name {
            color: #fff;
            font-size: 11px;
            margin-top: 4px;
          }
        }
      }
    }
  }
}
</style>
