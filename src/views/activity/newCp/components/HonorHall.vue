<!-- 荣耀殿堂弹窗 -->
<template>
  <div class="modal-mask" @click.self="$emit('close')">
    <div class="honor-modal">
      <!-- 头部：标题 + 周/月切换 -->
      <div class="modal-header">
        <div class="title">{{ t("cp.honorHall") }}</div>
        <div class="switch">
          <div
            :class="['switch-item', { 'switch-item-show': curType === 'week' }]"
            @click="curType = 'week'"
          >
            {{ t("cp.weekRank") }}
          </div>
          <div
            :class="['switch-item', { 'switch-item-show': curType === 'month' }]"
            @click="curType = 'month'"
          >
            {{ t("cp.monthRank") }}
          </div>
        </div>
        <div class="close-btn" @click="$emit('close')">✕</div>
      </div>

      <!-- 周期分段列表 -->
      <div class="period-list">
        <div class="period-item" v-for="(period, index) in periodList" :key="index">
          <div class="period-date">{{ period.date }}</div>
          <div class="top3">
            <div class="top-card" v-if="period.top1">
              <div class="top-no">TOP1</div>
              <img :src="period.top1.avatar" class="avatar" alt="" />
              <img :src="period.top1.reAvatar" class="avatar avatar-r" alt="" />
              <div class="love">{{ formatNum(period.top1.loveNum) }}</div>
            </div>
            <div class="top-card top-card-2" v-if="period.top2">
              <div class="top-no">TOP2</div>
              <img :src="period.top2.avatar" class="avatar" alt="" />
              <img :src="period.top2.reAvatar" class="avatar avatar-r" alt="" />
              <div class="love">{{ formatNum(period.top2.loveNum) }}</div>
            </div>
            <div class="top-card top-card-3" v-if="period.top3">
              <div class="top-no">TOP3</div>
              <img :src="period.top3.avatar" class="avatar" alt="" />
              <img :src="period.top3.reAvatar" class="avatar avatar-r" alt="" />
              <div class="love">{{ formatNum(period.top3.loveNum) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { useMainStore } from "@/pinia/index.js";
import * as api from "../api.js";
import { formatNum } from "../utils.js";

const props = defineProps({
  type: { type: String, default: "week" }, // week | month
});
defineEmits(["close"]);

const { t } = useI18n();
const store = useMainStore();

const curType = ref(props.type);
const periodList = ref([]);

// 把单个 top3 条目（ActivityCpLeaderboardVO）映射为模板字段
const mapTop = (item) => ({
  ...item,
  loveNum: item.integral ?? 0,
});

// GET /history：type=1 周榜 / type=2 月榜，返回前 3 个周期的 Top3
const fetchData = async () => {
  try {
    const type = curType.value === "month" ? 2 : 1;
    const res = await api.history(store, type);
    if (res?.code === 200) {
      // res.data: ActivityCp2026HistoryVO[] { type, period, top3[] }
      // 拍平成模板需要的 { date, top1, top2, top3 }
      periodList.value = (res.data || []).map((period) => {
        const top3 = (period.top3 || []).map(mapTop);
        return {
          date: period.period,
          top1: top3[0],
          top2: top3[1],
          top3: top3[2],
        };
      });
    } else {
      console.error("history error:", res?.message);
    }
  } catch (e) {
    console.error("honor error", e);
  }
};

watch(curType, fetchData);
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

  .honor-modal {
    width: 90%;
    max-width: 400px;
    max-height: 80vh;
    background: linear-gradient(180deg, #ff69b4 0%, #ff1493 100%);
    border-radius: 16px;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .modal-header {
      position: relative;
      padding: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      .title {
        font-size: 20px;
        font-weight: bold;
        color: #fff;
        margin-bottom: 12px;
      }
      .switch {
        display: flex;
        background: rgba(255,255,255,0.2);
        border-radius: 16px;
        padding: 4px;
        .switch-item {
          padding: 6px 20px;
          border-radius: 12px;
          color: #fff;
          font-size: 14px;
          &.switch-item-show {
            background: #fff;
            color: #ff1493;
            font-weight: bold;
          }
        }
      }
      .close-btn {
        position: absolute;
        top: 12px;
        right: 12px;
        width: 28px;
        height: 28px;
        line-height: 28px;
        text-align: center;
        color: #fff;
        font-size: 18px;
      }
    }

    .period-list {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      .period-item {
        background: rgba(255,255,255,0.15);
        border-radius: 12px;
        padding: 12px;
        margin-bottom: 12px;
        .period-date {
          text-align: center;
          color: #ffd700;
          font-size: 13px;
          margin-bottom: 12px;
        }
        .top3 {
          display: flex;
          justify-content: center;
          align-items: flex-end;
          gap: 12px;
          .top-card {
            text-align: center;
            .top-no {
              color: #ffd700;
              font-weight: bold;
              font-size: 12px;
              margin-bottom: 4px;
            }
            .avatar {
              width: 40px;
              height: 40px;
              border-radius: 50%;
              border: 2px solid #ffd700;
            }
            .avatar-r {
              margin-left: -10px;
            }
            .love {
              color: #ff69b4;
              font-size: 11px;
              margin-top: 4px;
            }
            &.top-card-2 { transform: scale(0.9); }
            &.top-card-3 { transform: scale(0.8); }
          }
        }
      }
    }
  }
}
</style>
