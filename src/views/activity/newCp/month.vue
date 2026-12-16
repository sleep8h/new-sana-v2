<!-- 月榜 tab -->
<template>
  <div class="month">
    <!-- 顶部操作区 -->
    <div class="action-bar">
      <div class="action-btn" @click="$emit('open-honor')">
        {{ t("cp.honorHall") }}
      </div>
      <div class="action-btn" @click="$emit('open-month-reward')">
        {{ t("cp.reward") }}
      </div>
    </div>

    <!-- 星空舞台 TOP1/2/3 沙发领奖台 -->
    <div class="stage">
      <div class="stage-bg"></div>
      <div class="podium-wrap">
        <div class="podium podium-2" v-if="rankList[1]">
          <div class="couch"></div>
          <img :src="rankList[1].avatar" class="avatar" alt="" />
          <img :src="rankList[1].reAvatar" class="avatar avatar-r" alt="" />
          <div class="podium-no">TOP2</div>
          <div class="love">{{ rankList[1].loveNum || 0 }}</div>
        </div>
        <div class="podium podium-1" v-if="rankList[0]">
          <div class="couch"></div>
          <img :src="rankList[0].avatar" class="avatar" alt="" />
          <img :src="rankList[0].reAvatar" class="avatar avatar-r" alt="" />
          <div class="podium-no">TOP1</div>
          <div class="love">{{ rankList[0].loveNum || 0 }}</div>
        </div>
        <div class="podium podium-3" v-if="rankList[2]">
          <div class="couch"></div>
          <img :src="rankList[2].avatar" class="avatar" alt="" />
          <img :src="rankList[2].reAvatar" class="avatar avatar-r" alt="" />
          <div class="podium-no">TOP3</div>
          <div class="love">{{ rankList[2].loveNum || 0 }}</div>
        </div>
      </div>
    </div>

    <!-- 4-6 名横条 -->
    <div class="rank-list">
      <div
        class="rank-item"
        v-for="(item, index) in rankList.slice(3, 6)"
        :key="index"
      >
        <div class="rank-no">{{ index + 4 }}</div>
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

defineEmits(["open-honor", "open-month-reward"]);

const { t } = useI18n();
const store = useMainStore();

const rankList = ref([]);
const selfRank = ref({});

// TODO: 替换为真实接口
const fetchRank = async () => {
  try {
    const res = await get("/h5doings/activity/newCp/monthRank", {
      uid: store.uid,
      ticket: store.ticket,
      language: store.language,
    });
    if (res?.code === 200) {
      rankList.value = res.data.rankList || [];
      selfRank.value = res.data.selfRank || {};
    }
  } catch (e) {
    console.error("monthRank error", e);
  }
};

onMounted(fetchRank);
</script>

<style lang="scss" scoped>
.month {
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

  .stage {
    position: relative;
    width: 100%;
    height: 300px;
    margin-bottom: 24px;
    .stage-bg {
      width: 100%; height: 100%;
      background: radial-gradient(ellipse at center, #4a2885 0%, #1a0b3d 100%);
      border-radius: 12px;
    }
    .podium-wrap {
      position: absolute;
      bottom: 20px;
      left: 0; right: 0;
      display: flex;
      justify-content: center;
      align-items: flex-end;
      gap: 16px;
    }
    .podium {
      position: relative;
      width: 100px;
      text-align: center;
      .couch {
        width: 100%;
        height: 60px;
        background: #ff69b4; // TODO: 换沙发图
        border-radius: 8px;
      }
      .avatar {
        width: 50px; height: 50px;
        border-radius: 50%;
        border: 2px solid #ffd700;
        position: absolute;
        top: -25px;
        left: 10px;
        &.avatar-r { left: 40px; }
      }
      .podium-no { margin-top: 8px; color: #ffd700; font-weight: bold; font-size: 14px; }
      .love { color: #ff69b4; font-size: 12px; }
      &.podium-1 {
        width: 120px;
        .couch { height: 70px; background: #ffd700; }
      }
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
      .rank-no {
        width: 30px;
        font-size: 14px;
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
      .rank-love { color: #ff69b4; font-weight: bold; }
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
        border: 2px solid #ffd700;
      }
      .love-icon { margin: 0 8px; color: #ff69b4; }
    }
    .rank-love { color: #ff69b4; font-weight: bold; }
  }

  .no-rank {
    text-align: center;
    color: #fff;
    padding: 40px 0;
  }
}
</style>
