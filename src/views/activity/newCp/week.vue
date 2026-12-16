<!-- 周榜 tab -->
<template>
  <div class="week">
    <!-- 顶部操作区：荣耀殿堂 + 奖励 -->
    <div class="action-bar">
      <div class="action-btn" @click="$emit('open-honor')">
        {{ t("cp.honorHall") }}
      </div>
      <div class="action-btn" @click="$emit('open-week-reward')">
        {{ t("cp.reward") }}
      </div>
    </div>

    <!-- TOP1-4 榜单横条 -->
    <div class="rank-list">
      <div
        class="rank-item"
        :class="'rank-' + (index + 1)"
        v-for="(item, index) in rankList.slice(0, 4)"
        :key="index"
      >
        <div class="rank-no">TOP{{ index + 1 }}</div>
        <div class="rank-avatars">
          <img :src="item.avatar" class="avatar" alt="" />
          <span class="love-icon">💗</span>
          <img :src="item.reAvatar" class="avatar" alt="" />
        </div>
        <div class="rank-love">{{ item.loveNum || 0 }}</div>
      </div>
    </div>

    <!-- 我的排名 -->
    <div class="my-rank" v-if="selfRank.uid">
      <div class="rank-no">{{ selfRank.index || "50+" }}</div>
      <div class="rank-avatars">
        <img :src="selfRank.avatar" class="avatar" alt="" />
        <span class="love-icon">💗</span>
        <img :src="selfRank.reAvatar" class="avatar" alt="" />
      </div>
      <div class="rank-love">{{ selfRank.loveNum || 0 }}</div>
    </div>
    <div class="no-rank" v-else>
      {{ t("cp.noCp") }}
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import { get } from "@/utils/http.js";

defineEmits(["open-honor", "open-week-reward"]);

const { t } = useI18n();
const store = useMainStore();

const rankList = ref([]);
const selfRank = ref({});

// TODO: 替换为真实接口
const fetchRank = async () => {
  try {
    const res = await get("/h5doings/activity/newCp/weekRank", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      rankList.value = res.data.rankList || [];
      selfRank.value = res.data.selfRank || {};
    }
  } catch (e) {
    console.error("weekRank error", e);
  }
};

onMounted(fetchRank);
</script>

<style lang="scss" scoped>
.week {
  width: 100%;
  min-height: 600px;
  padding: 16px;
  box-sizing: border-box;

  .action-bar {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
    .action-btn {
      padding: 8px 16px;
      background: linear-gradient(180deg, #ffd700, #ffaa00);
      border-radius: 20px;
      color: #fff;
      font-size: 14px;
      font-weight: bold;
    }
  }

  .rank-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 24px;
    .rank-item {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      background: rgba(255,255,255,0.1);
      border-radius: 12px;
      &.rank-1 { background: linear-gradient(90deg, rgba(255,215,0,0.3), rgba(255,215,0,0.1)); }
      &.rank-2 { background: linear-gradient(90deg, rgba(192,192,192,0.3), rgba(192,192,192,0.1)); }
      &.rank-3 { background: linear-gradient(90deg, rgba(205,127,50,0.3), rgba(205,127,50,0.1)); }
      .rank-no {
        width: 50px;
        font-size: 14px;
        font-weight: bold;
        color: #ffd700;
      }
      .rank-avatars {
        display: flex;
        align-items: center;
        flex: 1;
        .avatar {
          width: 44px; height: 44px;
          border-radius: 50%;
          border: 2px solid #ff69b4;
        }
        .love-icon { margin: 0 8px; color: #ff69b4; }
      }
      .rank-love { color: #ff69b4; font-weight: bold; font-size: 16px; }
    }
  }

  .my-rank {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    background: rgba(255,255,255,0.15);
    border-radius: 12px;
    border: 1px solid #ffd700;
    .rank-no {
      width: 50px;
      font-size: 14px;
      font-weight: bold;
      color: #ffd700;
    }
    .rank-avatars {
      display: flex;
      align-items: center;
      flex: 1;
      .avatar {
        width: 44px; height: 44px;
        border-radius: 50%;
        border: 2px solid #ff69b4;
      }
      .love-icon { margin: 0 8px; color: #ff69b4; }
    }
    .rank-love { color: #ff69b4; font-weight: bold; font-size: 16px; }
  }

  .no-rank {
    text-align: center;
    color: #fff;
    padding: 40px 0;
  }
}
</style>
