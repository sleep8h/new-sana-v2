<!-- 周榜奖励弹窗（周榜奖励配置，groupType=3） -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="reward-modal">
      <div class="modal-header">
        <div class="title">{{ t("cp.weekReward") }}</div>
        <div class="close-btn" @click="$emit('close')">✕</div>
      </div>

      <!-- 按榜单名次分组展示（rankRewardsV2 返回 Map<名次, PrizeVO[]>） -->
      <div class="reward-group" v-for="(group, index) in groups" :key="index">
        <div class="group-no">{{ group.label }}</div>
        <div class="reward-grid">
          <div class="reward-item" v-for="(item, i) in group.rewards" :key="i">
            <img :src="item.rewardUrl || item.url" class="reward-img" alt="" />
            <div class="reward-name">{{ item.prizeName }}</div>
          </div>
        </div>
      </div>
      <div class="empty" v-if="groups.length === 0">{{ t("cp.noReward") }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "../api.js";

defineEmits(["close"]);

const { t } = useI18n();
const store = useMainStore();

// rankRewardsV2 返回 Map<Integer, List<PrizeVO>>，key 即榜单名次
const rewardMap = ref({});

// 转成按 key 升序的分组数组，供模板 v-for
const groups = computed(() =>
  Object.entries(rewardMap.value || {})
    .map(([lv, rewards]) => ({
      lv,
      label: `TOP${lv}`,
      rewards: rewards || [],
    }))
    .sort((a, b) => Number(a.lv) - Number(b.lv)),
);

// GET /rankRewardsV2?groupType=3 周榜奖励
const fetchData = async () => {
  try {
    const res = await api.rankRewardsV2(store, 3);
    if (res?.code === 200) {
      rewardMap.value = res.data || {};
    } else {
      console.error("rankRewards error:", res?.message);
    }
  } catch (e) {
    console.error("weekRewards error", e);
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
