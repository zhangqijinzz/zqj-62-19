import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  StreetArchive,
  MovingRecord,
  CityStory,
  IdentityCard,
  UserProfile,
  PackedItem,
  CityAggregation,
  HistoricalEvent,
} from '@/types'
import { cityStories as initialCityStories } from '@/data/cityStories'
import { historicalEvents } from '@/data/historicalEvents'

interface AppState {
  profile: UserProfile
  archives: StreetArchive[]
  movingRecords: MovingRecord[]
  currentPackingItems: PackedItem[]
  cityStories: CityStory[]
  identityCards: IdentityCard[]
  showEraBackground: boolean
  historicalEvents: HistoricalEvent[]
  setProfile: (profile: UserProfile) => void
  addArchive: (archive: StreetArchive) => void
  removeArchive: (id: string) => void
  addMovingRecord: (record: MovingRecord) => void
  setCurrentPackingItems: (items: PackedItem[]) => void
  unlockStory: (storyId: string) => void
  addIdentityCard: (card: IdentityCard) => void
  toggleEraBackground: () => void
  updateMovingRecordCity: (recordId: string, city: string) => void
  getCityAggregations: () => CityAggregation[]
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      profile: {
        nickname: '流动少年',
        avatar: '🧑',
      },
      archives: [],
      movingRecords: [],
      currentPackingItems: [],
      cityStories: initialCityStories,
      identityCards: [],
      showEraBackground: true,
      historicalEvents,
      setProfile: (profile) => set({ profile }),
      addArchive: (archive) =>
        set((state) => ({ archives: [archive, ...state.archives] })),
      removeArchive: (id) =>
        set((state) => ({ archives: state.archives.filter((a) => a.id !== id) })),
      addMovingRecord: (record) =>
        set((state) => ({ movingRecords: [record, ...state.movingRecords] })),
      setCurrentPackingItems: (items) => set({ currentPackingItems: items }),
      unlockStory: (storyId) =>
        set((state) => ({
          cityStories: state.cityStories.map((s) =>
            s.id === storyId ? { ...s, unlocked: true } : s,
          ),
        })),
      addIdentityCard: (card) =>
        set((state) => ({ identityCards: [card, ...state.identityCards] })),
      toggleEraBackground: () =>
        set((state) => ({ showEraBackground: !state.showEraBackground })),
      updateMovingRecordCity: (recordId: string, city: string) =>
        set((state) => ({
          movingRecords: state.movingRecords.map((r) =>
            r.id === recordId ? { ...r, city } : r,
          ),
        })),
      getCityAggregations: () => {
        const { movingRecords } = get()
        const cityMap = new Map<string, string[]>()
        movingRecords.forEach((record) => {
          const city = record.city || '未知城市'
          if (!cityMap.has(city)) {
            cityMap.set(city, [])
          }
          cityMap.get(city)!.push(record.id)
        })
        const aggregations: CityAggregation[] = []
        cityMap.forEach((recordIds, city) => {
          aggregations.push({
            city,
            count: recordIds.length,
            recordIds,
          })
        })
        return aggregations.sort((a, b) => b.count - a.count)
      },
    }),
    {
      name: 'street-museum-storage',
    },
  ),
)
