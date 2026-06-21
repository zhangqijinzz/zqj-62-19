import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Package,
  Calendar,
  MapPin,
  Eye,
  EyeOff,
  Edit3,
  Check,
  X,
  Layers,
  Building2,
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'
import Tape from '@/components/Tape'
import { useAppStore } from '@/store/useAppStore'
import type { HistoricalEvent, MovingRecord } from '@/types'

const cityColors: Record<string, string> = {
  北京: 'bg-red-500',
  上海: 'bg-blue-500',
  广州: 'bg-green-500',
  深圳: 'bg-purple-500',
  杭州: 'bg-teal-500',
  成都: 'bg-amber-500',
  武汉: 'bg-orange-500',
  南京: 'bg-indigo-500',
  西安: 'bg-yellow-600',
  重庆: 'bg-pink-500',
  天津: 'bg-cyan-500',
  苏州: 'bg-lime-500',
  未知城市: 'bg-gray-400',
}

const categoryColors: Record<string, string> = {
  经济: 'bg-yellow-400/30 border-yellow-600',
  社会: 'bg-red-400/30 border-red-600',
  科技: 'bg-blue-400/30 border-blue-600',
  文化: 'bg-purple-400/30 border-purple-600',
  政策: 'bg-green-400/30 border-green-600',
}

function getCityColor(city: string): string {
  return cityColors[city] || 'bg-earth-brown'
}

function parseYear(dateStr: string): number {
  const match = dateStr.match(/(\d{4})/)
  return match ? parseInt(match[1]) : new Date().getFullYear()
}

function getEventDateStr(event: HistoricalEvent): string {
  if (event.month && event.day) {
    return `${event.year}.${String(event.month).padStart(2, '0')}.${String(event.day).padStart(2, '0')}`
  }
  if (event.month) {
    return `${event.year}.${String(event.month).padStart(2, '0')}`
  }
  return `${event.year}`
}

function sortRecordsByDate(records: MovingRecord[]): MovingRecord[] {
  return [...records].sort((a, b) => {
    return new Date(a.moveDate).getTime() - new Date(b.moveDate).getTime()
  })
}

function getEventsInRange(
  events: HistoricalEvent[],
  records: MovingRecord[],
): HistoricalEvent[] {
  if (records.length === 0) return events
  const sortedRecords = sortRecordsByDate(records)
  const minYear = parseYear(sortedRecords[0].moveDate) - 1
  const maxYear = parseYear(sortedRecords[sortedRecords.length - 1].moveDate) + 1
  return events.filter((e) => e.year >= minYear && e.year <= maxYear)
}

function calculateEventPosition(
  event: HistoricalEvent,
  sortedRecords: MovingRecord[],
): number {
  if (sortedRecords.length === 0) return 50

  const firstYear = parseYear(sortedRecords[0].moveDate)
  const lastYear = parseYear(sortedRecords[sortedRecords.length - 1].moveDate)
  const totalSpan = lastYear - firstYear || 1

  const eventYear = event.year
  const relativePosition = (eventYear - firstYear) / totalSpan

  return Math.max(5, Math.min(95, relativePosition * 100))
}

export default function TimelinePage() {
  const movingRecords = useAppStore((state) => state.movingRecords)
  const showEraBackground = useAppStore((state) => state.showEraBackground)
  const toggleEraBackground = useAppStore((state) => state.toggleEraBackground)
  const historicalEvents = useAppStore((state) => state.historicalEvents)
  const updateMovingRecordCity = useAppStore((state) => state.updateMovingRecordCity)
  const getCityAggregations = useAppStore((state) => state.getCityAggregations)

  const [editingRecordId, setEditingRecordId] = useState<string | null>(null)
  const [editingCity, setEditingCity] = useState('')
  const [showCityStats, setShowCityStats] = useState(true)

  const sortedRecords = useMemo(() => sortRecordsByDate(movingRecords), [movingRecords])
  const relevantEvents = useMemo(
    () => getEventsInRange(historicalEvents, movingRecords),
    [historicalEvents, movingRecords],
  )
  const cityAggregations = useMemo(() => getCityAggregations(), [getCityAggregations])

  const handleStartEditCity = (record: MovingRecord) => {
    setEditingRecordId(record.id)
    setEditingCity(record.city || '')
  }

  const handleSaveCity = (recordId: string) => {
    if (editingCity.trim()) {
      updateMovingRecordCity(recordId, editingCity.trim())
    }
    setEditingRecordId(null)
    setEditingCity('')
  }

  const handleCancelEdit = () => {
    setEditingRecordId(null)
    setEditingCity('')
  }

  const handleKeyDown = (e: React.KeyboardEvent, recordId: string) => {
    if (e.key === 'Enter') {
      handleSaveCity(recordId)
    } else if (e.key === 'Escape') {
      handleCancelEdit()
    }
  }

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/packing"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border-3 border-ink-black font-bold text-ink-black"
          style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
        >
          <ArrowLeft size={18} />
          返回打包游戏
        </Link>
        <h1 className="handwritten text-3xl md:text-4xl text-ink-black">
          🕰️ 我的搬家时间线
        </h1>
        <div className="w-[140px]" />
      </div>

      {movingRecords.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          <button
            onClick={toggleEraBackground}
            className={`inline-flex items-center gap-2 px-4 py-2 border-3 border-ink-black font-bold text-sm transition-all ${
              showEraBackground
                ? 'bg-electric-teal text-white'
                : 'bg-white text-ink-black'
            }`}
            style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
          >
            {showEraBackground ? <Eye size={16} /> : <EyeOff size={16} />}
            {showEraBackground ? '隐藏时代背景' : '显示时代背景'}
          </button>

          <button
            onClick={() => setShowCityStats(!showCityStats)}
            className={`inline-flex items-center gap-2 px-4 py-2 border-3 border-ink-black font-bold text-sm transition-all ${
              showCityStats
                ? 'bg-neon-pink text-white'
                : 'bg-white text-ink-black'
            }`}
            style={{ boxShadow: '3px 3px 0 #1A1A1A' }}
          >
            <Layers size={16} />
            {showCityStats ? '隐藏城市统计' : '显示城市统计'}
          </button>
        </div>
      )}

      <AnimatePresence>
        {showCityStats && movingRecords.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white sticker-border p-5 mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Building2 size={20} className="text-neon-orange" />
                <h3 className="handwritten text-xl text-ink-black">城市迁徙统计</h3>
              </div>
              <div className="flex flex-wrap gap-3">
                {cityAggregations.map((agg) => (
                  <motion.div
                    key={agg.city}
                    className="flex items-center gap-2 px-4 py-2 border-3 border-ink-black"
                    style={{
                      backgroundColor: agg.city === '未知城市' ? '#f3f4f6' : '#fff',
                      boxShadow: '2px 2px 0 #1A1A1A',
                    }}
                    whileHover={{ y: -2 }}
                  >
                    <span
                      className={`w-4 h-4 rounded-full ${getCityColor(agg.city)}`}
                    />
                    <span className="font-bold text-ink-black">{agg.city}</span>
                    <span className="px-2 py-0.5 bg-neon-orange text-white text-xs font-bold">
                      {agg.count} 次
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {movingRecords.length === 0 ? (
        <motion.div
          className="text-center py-20 bg-white sticker-border"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <div className="text-6xl mb-4">🏚️</div>
          <h3 className="handwritten text-2xl text-ink-black mb-2">还没有搬家记录</h3>
          <p className="text-ink-black/60 mb-6">去打包游戏，记录你的第一次搬家吧！</p>
          <Link
            to="/packing"
            className="sticker-btn bg-neon-orange text-white inline-flex items-center"
          >
            📦 去打包
          </Link>
        </motion.div>
      ) : (
        <div className="relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-earth-brown/30 -translate-x-1/2 hidden md:block" />

          <AnimatePresence>
            {showEraBackground && relevantEvents.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none z-0 hidden md:block"
              >
                {relevantEvents.map((event) => {
                  const position = calculateEventPosition(event, sortedRecords)
                  return (
                    <motion.div
                      key={event.id}
                      className={`absolute left-0 right-0 px-4 py-2 mx-8 border-l-4 border-r-4 ${categoryColors[event.category]}`}
                      style={{
                        top: `${position}%`,
                        transform: 'translateY(-50%)',
                      }}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{event.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-ink-black/70">
                              {getEventDateStr(event)}
                            </span>
                            <span className="text-xs px-2 py-0.5 bg-ink-black/10 rounded">
                              {event.category}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-ink-black truncate">
                            {event.title}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-10 relative z-10">
            {sortedRecords.map((record, displayIndex) => {
              const actualIndex = movingRecords.findIndex((r) => r.id === record.id)
              const isLeft = displayIndex % 2 === 0
              const displayCity = record.city || '未知城市'
              const isEditing = editingRecordId === record.id

              return (
                <motion.div
                  key={record.id}
                  className={`relative md:grid md:grid-cols-2 md:gap-8 ${
                    isLeft ? '' : 'md:[&>div:first-child]:col-start-2'
                  }`}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: displayIndex * 0.1 }}
                >
                  <div className="hidden md:flex absolute left-1/2 top-6 w-4 h-4 -translate-x-1/2 bg-neon-orange border-3 border-ink-black rounded-full z-10" />

                  <div className={`${isLeft ? 'md:pr-8' : 'md:pl-8 md:col-start-2'}`}>
                    <div className="relative bg-white sticker-border p-5">
                      <Tape
                        color={isLeft ? 'yellow' : 'pink'}
                        rotate={isLeft ? -4 : 4}
                        width={65}
                        className={`top-0 ${isLeft ? 'left-6' : 'right-6'}`}
                      />

                      <div className="pt-2">
                        <div className="flex items-center gap-2 text-ink-black/50 text-sm mb-3 flex-wrap">
                          <Calendar size={14} />
                          {record.moveDate}
                          <span className="ml-auto text-neon-orange font-bold">
                            第 {movingRecords.length - actualIndex} 次搬家
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mb-3 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-3 h-3 rounded-full ${getCityColor(displayCity)}`}
                            />
                            {isEditing ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="text"
                                  value={editingCity}
                                  onChange={(e) => setEditingCity(e.target.value)}
                                  onKeyDown={(e) => handleKeyDown(e, record.id)}
                                  placeholder="输入城市名称"
                                  className="px-2 py-1 border-2 border-ink-black text-sm w-28 focus:outline-none focus:border-neon-orange"
                                  autoFocus
                                />
                                <button
                                  onClick={() => handleSaveCity(record.id)}
                                  className="p-1 bg-green-500 text-white"
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="p-1 bg-red-500 text-white"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <span
                                  className={`px-2 py-0.5 text-xs font-bold text-white ${getCityColor(displayCity)}`}
                                >
                                  {displayCity}
                                </span>
                                <button
                                  onClick={() => handleStartEditCity(record)}
                                  className="p-1 text-ink-black/50 hover:text-neon-orange transition-colors"
                                  title={record.city ? '修改城市' : '补填城市'}
                                >
                                  <Edit3 size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 mb-3 text-sm">
                          <MapPin size={14} className="text-neon-pink" />
                          <span className="text-ink-black/70">{record.fromAddress}</span>
                          <span className="text-ink-black/40">→</span>
                          <span className="text-ink-black/70">{record.toAddress}</span>
                        </div>

                        <p className="text-ink-black/60 text-sm mb-4">{record.description}</p>

                        <div className="border-t-2 border-dashed border-ink-black/20 pt-3">
                          <div className="flex items-center gap-2 text-sm font-bold text-ink-black/70 mb-2">
                            <Package size={14} />
                            带走了 {record.items.length} 件记忆：
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {record.items.map((item) => (
                              <motion.div
                                key={item.id}
                                className="flex items-center gap-1.5 px-2 py-1 bg-wall-cream border-2 border-ink-black/50 text-xs"
                                whileHover={{ y: -2 }}
                                title={item.memoryStory}
                              >
                                <span>{item.emoji}</span>
                                <span className="truncate max-w-[80px]">{item.name}</span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </PageWrapper>
  )
}
